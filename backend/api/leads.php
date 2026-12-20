<?php
/**
 * POST /api/leads.php  (JSON or form-encoded)
 *
 * {
 *   "lead_type": "inspection" | "brochure" | "callback" | "diaspora" | "enquiry"
 *                | "documents" (verification pack) | "alerts" (new listings) | "newsletter"
 *                | "quote" (payment-plan PDF) | "partner" (realtor programme application)
 *                | "career" (job application from /careers, sent as multipart/form-data with the CV as file "cv";
 *                  role and LinkedIn link are in "message"),
 *   "referral_code": "ADA123",  // from a partner's ?ref= link (optional)
 *   "company": "", "city": "",  // partner applications
 *   "name": "Ada Obi", "phone": "+2348012345678", "email": "ada@example.com",
 *   "country": "United Kingdom", "property_id": 2,
 *   "preferred_date": "2026-12-12", "inspection_mode": "physical" | "virtual",
 *   "budget": "₦100m – ₦300m", "message": "...",
 *   "utm_source": "", "utm_medium": "", "utm_campaign": "", "page_url": "",
 *   "website": ""   // honeypot: must stay empty
 * }
 */
declare(strict_types=1);

require_once dirname(__DIR__) . '/lib/bootstrap.php';

run_api(function (): void {
    api_headers(['POST']);

    $raw = file_get_contents('php://input', false, null, 0, 65536) ?: '';
    $input = str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')
        ? (json_decode($raw, true) ?: [])
        : $_POST;
    if (!is_array($input)) {
        json_error('Invalid request body');
    }

    $field = static function (string $key, int $max = 255) use ($input): string {
        $value = $input[$key] ?? '';
        if (!is_scalar($value)) {
            return '';
        }
        $value = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', (string) $value) ?? '';
        if ($key !== 'message') {
            $value = preg_replace('/[\r\n\t]+/', ' ', $value) ?? ''; // single-line fields
        }
        $value = trim($value);
        return mb_substr($value, 0, $max);
    };

    // Honeypot: pretend success so bots don't retry.
    if ($field('website') !== '') {
        json_response(['success' => true, 'message' => 'Thank you.']);
    }

    $errors = [];
    $leadType = $field('lead_type', 20);
    if (!in_array($leadType, LEAD_TYPES, true)) {
        $errors['lead_type'] = 'Unknown request type.';
    }

    $name = $field('name', 120);
    if ($name === '' && in_array($leadType, ['newsletter', 'alerts'], true)) {
        $name = $leadType === 'newsletter' ? 'Newsletter subscriber' : 'Alert subscriber';
    }
    if (mb_strlen($name) < 2) {
        $errors['name'] = 'Please enter your full name.';
    }

    // Newsletter needs only an email; alerts need a phone or an email; everything else needs a phone.
    $phone = $field('phone', 40);
    $email = $field('email', 190);
    $phoneOptional = in_array($leadType, ['newsletter', 'alerts'], true);
    if ($phone !== '' || !$phoneOptional) {
        if (!preg_match('/^\+?[0-9][0-9\s\-().]{6,24}$/', $phone)) {
            $errors['phone'] = 'Please enter a valid phone number, with country code if outside Nigeria.';
        }
    }
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }
    if (in_array($leadType, ['brochure', 'newsletter', 'documents', 'partner', 'career'], true) && $email === '') {
        $errors['email'] = 'Please enter your email address.';
    }
    if ($leadType === 'alerts' && $phone === '' && $email === '') {
        $errors['email'] = 'Enter an email or a WhatsApp number for your alerts.';
    }

    $propertyId = filter_var($input['property_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]) ?: null;
    $property = null;
    if ($propertyId !== null) {
        $stmt = db()->prepare('SELECT id, title, slug, brochure_url FROM properties WHERE id = ? AND is_active = 1');
        $stmt->execute([$propertyId]);
        $property = $stmt->fetch() ?: null;
        if ($property === null) {
            $propertyId = null;
        }
    }

    $preferredDate = $field('preferred_date', 10);
    if ($preferredDate !== '') {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $preferredDate);
        if (!$date || $date->format('Y-m-d') !== $preferredDate || $date < new DateTimeImmutable('today')) {
            $errors['preferred_date'] = 'Please choose a date from today onwards.';
        }
    } else {
        $preferredDate = null;
    }
    if ($leadType === 'inspection' && $preferredDate === null) {
        $errors['preferred_date'] = 'Please choose an inspection date.';
    }

    $mode = $field('inspection_mode', 10);
    $mode = in_array($mode, ['physical', 'virtual'], true) ? $mode : null;

    $referral = strtoupper(preg_replace('/[^A-Za-z0-9\-]/', '', $field('referral_code', 40)) ?? '');

    // Job applications must include a CV (PDF or Word, checked by real file type, not the name).
    $cvUpload = null;
    if ($leadType === 'career') {
        $cvUpload = validate_cv($_FILES['cv'] ?? null, $errors);
    }

    if ($errors) {
        json_error('Please correct the highlighted fields.', 422, ['errors' => $errors]);
    }

    // Simple per-IP rate limit.
    $ip = client_ip();
    $recent = db()->prepare('SELECT COUNT(*) FROM leads WHERE ip_address = ? AND created_at > (NOW() - INTERVAL ? MINUTE)');
    $recent->execute([$ip, LEAD_RATE_WINDOW_MIN]);
    if ((int) $recent->fetchColumn() >= LEAD_RATE_LIMIT) {
        json_error('Too many requests. Please try again in a few minutes or chat with us on WhatsApp.', 429);
    }

    $cvFile = $cvUpload ? store_cv($cvUpload) : '';
    if ($cvUpload && $cvFile === '') {
        json_error('We could not save your CV. Please try again, or send it to us on WhatsApp.', 500);
    }

    $stmt = db()->prepare(
        'INSERT INTO leads (lead_type, name, email, phone, country, property_id, preferred_date, inspection_mode,
                            budget, message, cv_file, utm_source, utm_medium, utm_campaign, referral_code, page_url, ip_address, user_agent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $leadType, $name, $email, $phone, $field('country', 80), $propertyId, $preferredDate, $mode,
        $field('budget', 60), $field('message', 2000), $cvFile, $field('utm_source', 100), $field('utm_medium', 100),
        $field('utm_campaign', 150), $referral, $field('page_url', 500), $ip, mb_substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 255),
    ]);
    $leadId = (int) db()->lastInsertId();

    if ($leadType === 'partner') {
        db()->prepare('INSERT INTO partners (name, company, phone, email, city) VALUES (?, ?, ?, ?, ?)')
            ->execute([$name, $field('company', 150), $phone, $email, $field('city', 80)]);
    }

    if (LEAD_CONFIRMATION_EMAIL && $email !== '' && $leadType !== 'newsletter') {
        confirm_to_lead($email, $name, $leadType, $property, $preferredDate, $mode);
    }

    notify_sales($leadId, $leadType, $name, $phone, $email, $property, $preferredDate, $mode, $field('country', 80), $field('message', 2000), $cvFile);

    $settings = settings();
    $waText = sprintf(
        'Hello Solap Signature, I just submitted %s (ref #%d)%s.',
        [
            'inspection' => 'an inspection request', 'brochure' => 'a brochure request', 'callback' => 'a call-back request',
            'diaspora' => 'a diaspora call request', 'enquiry' => 'an enquiry', 'documents' => 'a document pack request',
            'alerts' => 'a property alert sign-up', 'newsletter' => 'a newsletter sign-up',
            'quote' => 'a payment schedule request', 'partner' => 'a partner programme application',
            'career' => 'a job application',
        ][$leadType],
        $leadId,
        $property ? ' for ' . $property['title'] : ''
    );

    $messages = [
        'inspection' => 'Your inspection request is booked. Our team will call you within 2 business hours to confirm.',
        'brochure'   => 'Thank you! Your brochure is ready below and a copy is on its way to your inbox.',
        'callback'   => 'Thank you! A property advisor will call you shortly.',
        'diaspora'   => 'Thank you! A diaspora desk advisor will contact you at your preferred time.',
        'enquiry'    => 'Thank you! We have received your enquiry and will respond shortly.',
        'documents'  => 'Thank you! We will email the verification pack and arrange access for your lawyer.',
        'alerts'     => 'You are on the list. We will tell you as soon as a matching property is released.',
        'newsletter' => 'Thank you for subscribing. Look out for our next investor update.',
        'quote'      => 'Your payment schedule is ready to download. An advisor will be in touch to answer any questions.',
        'partner'    => 'Thank you for applying. We will review your application and send your partner code and referral link within 2 business days.',
        'career'     => 'Thank you for applying. We read every application and will contact you by phone or email if you are shortlisted.',
    ];

    json_response([
        'success'      => true,
        'lead_id'      => $leadId,
        'message'      => $messages[$leadType],
        'brochure_url' => ($leadType === 'brochure' && !empty($property['brochure_url'])) ? absolute_url($property['brochure_url']) : null,
        'whatsapp_url' => 'https://wa.me/' . $settings['whatsapp_number'] . '?text=' . rawurlencode($waText),
    ], 201);
});

function notify_sales(int $id, string $type, string $name, string $phone, string $email, ?array $property, ?string $date, ?string $mode, string $country, string $message, string $cvFile = ''): void
{
    $to = settings()['sales_email'];
    if ($to === '' || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
        return;
    }
    $subject = sprintf('[New %s lead #%d] %s%s', ucfirst($type), $id, $name, $property ? ' — ' . $property['title'] : '');
    $lines = [
        "Lead #$id ($type)",
        "Name: $name",
        'Phone: ' . ($phone ?: '—'),
        'WhatsApp: ' . ($phone ? 'https://wa.me/' . preg_replace('/\D+/', '', $phone) : '—'),
        'Email: ' . ($email ?: '—'),
        'Country: ' . ($country ?: '—'),
        'Property: ' . ($property ? $property['title'] . ' (' . SITE_URL . '/properties/' . $property['slug'] . ')' : '—'),
        'Preferred date: ' . ($date ?: '—') . ($mode ? " ($mode)" : ''),
        '',
        'Message:',
        $message ?: '—',
        '',
        ...($cvFile !== '' ? ['CV (sign in to download): ' . SITE_URL . '/admin/cv.php?id=' . $id, ''] : []),
        'Export all leads: ' . SITE_URL . '/admin/export-leads.php',
    ];
    $headers = [
        'From: ' . SITE_NAME . ' <' . MAIL_FROM . '>',
        'Content-Type: text/plain; charset=UTF-8',
    ];
    if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $headers[] = 'Reply-To: ' . $email;
    }
    // Single-line fields have CR/LF stripped and Reply-To is a validated address, so no header injection.
    $subject = '=?UTF-8?B?' . base64_encode(str_replace(["\r", "\n"], ' ', $subject)) . '?=';
    if (!@mail($to, $subject, implode("\n", $lines), implode("\r\n", $headers))) {
        error_log("Lead #$id saved but notification email failed.");
    }
}

/** "We received your request" email to the buyer: sets expectations and gives a direct WhatsApp line. */
function confirm_to_lead(string $email, string $name, string $type, ?array $property, ?string $date, ?string $mode): void
{
    $s = settings();
    $first = trim(explode(' ', $name)[0]) ?: 'there';
    $about = $property ? ' for ' . $property['title'] : '';
    $what = [
        'inspection' => "We have received your inspection request$about" . ($date ? ' for ' . date('l j F Y', strtotime($date)) . ($mode === 'virtual' ? ' (live video call)' : ' (on-site visit)') : '') . '. An advisor will call you to confirm the time.',
        'brochure'   => "Thank you for requesting the brochure$about. An advisor will follow up to answer any questions.",
        'callback'   => 'We have received your call-back request. An advisor will call you shortly.',
        'diaspora'   => 'We have received your diaspora call request. An advisor will contact you at your preferred time.',
        'documents'  => "We have received your request for the verification pack$about. We will email the document list and arrange for your lawyer to inspect the full copies.",
        'alerts'     => 'You are on our alert list. We will contact you when a matching property is released.',
        'quote'      => "Here is a copy of your payment schedule request$about. An advisor will be in touch to answer any questions.",
        'partner'    => 'Thank you for applying to the Solap partner programme. We will review your application and send your partner code within 2 business days.',
        'enquiry'    => 'We have received your enquiry and will respond shortly.',
        'career'     => 'Thank you for applying for a role at Solap Signature. We read every application and will contact you if you are shortlisted. We never charge candidates any fee at any stage of recruitment.',
    ][$type] ?? 'We have received your request.';
    $body = "Hello $first,\n\n$what\n\n"
        . 'Need us sooner? Chat with us on WhatsApp: https://wa.me/' . $s['whatsapp_number'] . "\n"
        . 'Or call: ' . $s['sales_phone'] . "\n\n"
        . "A reminder for your safety: we will only ever ask you to pay into the company's corporate bank account, and your lawyer is welcome to inspect every title document first.\n\n"
        . SITE_NAME . "\n" . SITE_URL . "\n";
    send_mail($email, SITE_NAME . ': we received your request', $body, $s['sales_email']);
}

/**
 * Checks an uploaded CV: present, within MAX_CV_BYTES, and really a PDF or Word file (by content, via finfo
 * and magic bytes, not by the name the browser sent). Adds a message to $errors and returns null on failure.
 *
 * @return array{tmp: string, ext: string}|null
 */
function validate_cv(mixed $file, array &$errors): ?array
{
    $limit = (int) round(MAX_CV_BYTES / 1024 / 1024);
    if (!is_array($file) || !isset($file['error']) || is_array($file['error']) || $file['error'] === UPLOAD_ERR_NO_FILE) {
        $errors['cv'] = "Please upload your CV (PDF or Word, up to {$limit} MB).";
        return null;
    }
    if (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || (int) $file['size'] > MAX_CV_BYTES) {
        $errors['cv'] = "Your CV is larger than {$limit} MB. Please upload a smaller copy (for example, export it as PDF).";
        return null;
    }
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name']) || (int) $file['size'] === 0) {
        $errors['cv'] = 'Your CV did not upload. Please choose the file again.';
        return null;
    }

    $allowed = [
        'pdf'  => ['application/pdf'],
        'doc'  => ['application/msword', 'application/x-ole-storage', 'application/CDFV2', 'application/vnd.ms-office'],
        'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip'],
    ];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']) ?: '';
    $head = (string) file_get_contents($file['tmp_name'], false, null, 0, 8);
    $ext = match (true) {
        str_starts_with($head, '%PDF') && in_array($mime, $allowed['pdf'], true) => 'pdf',
        str_starts_with($head, "PK\x03\x04") && in_array($mime, $allowed['docx'], true) => 'docx',
        str_starts_with($head, "\xD0\xCF\x11\xE0") && in_array($mime, $allowed['doc'], true) => 'doc',
        default => '',
    };
    if ($ext === '') {
        $errors['cv'] = 'Please upload your CV as a PDF or Word document (.pdf, .doc or .docx).';
        return null;
    }
    return ['tmp' => $file['tmp_name'], 'ext' => $ext];
}

/** Moves a validated CV into CV_DIR under a random name; returns the stored file name, or '' on failure. */
function store_cv(array $cv): string
{
    if (!is_dir(CV_DIR) && !@mkdir(CV_DIR, 0750, true)) {
        error_log('CV directory could not be created: ' . CV_DIR);
        return '';
    }
    $name = date('Ymd') . '-' . bin2hex(random_bytes(12)) . '.' . $cv['ext'];
    if (!move_uploaded_file($cv['tmp'], CV_DIR . '/' . $name)) {
        error_log('CV upload could not be moved to ' . CV_DIR);
        return '';
    }
    @chmod(CV_DIR . '/' . $name, 0640);
    return $name;
}
