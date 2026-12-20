<?php
/**
 * Lead follow-up automation. Run once a day from cPanel → Cron Jobs:
 *
 *   0 8 * * *  /usr/local/bin/php /home/CPANELUSER/public_html/cron/lead-followups.php
 *
 * 1. Emails sales a digest of leads still marked "new" after SALES_DIGEST_AFTER_HOURS.
 * 2. If FOLLOWUP_AFTER_DAYS > 0, sends ONE friendly follow-up email to leads (with an email
 *    address) still marked "new" after that many days, then records it so it never repeats.
 * Mark leads "contacted" in /admin to stop both.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Run from the command line (cron) only.');
}

require_once dirname(__DIR__) . '/lib/bootstrap.php';

$s = settings();

// 1. Sales digest
$stale = db()->prepare(
    "SELECT l.id, l.created_at, l.lead_type, l.name, l.phone, l.email, l.referral_code, p.title AS property
       FROM leads l LEFT JOIN properties p ON p.id = l.property_id
      WHERE l.status = 'new' AND l.lead_type NOT IN ('newsletter')
        AND l.created_at < (NOW() - INTERVAL ? HOUR)
      ORDER BY l.created_at"
);
$stale->execute([SALES_DIGEST_AFTER_HOURS]);
$rows = $stale->fetchAll();
if ($rows) {
    $lines = [count($rows) . ' lead(s) are still marked "new" after ' . SALES_DIGEST_AFTER_HOURS . ' hours:', ''];
    foreach ($rows as $r) {
        $lines[] = sprintf('#%d  %s  %s  %s  %s%s%s', $r['id'], substr($r['created_at'], 0, 16), $r['lead_type'], $r['name'],
            $r['phone'] ?: $r['email'], $r['property'] ? '  — ' . $r['property'] : '', $r['referral_code'] ? '  [ref ' . $r['referral_code'] . ']' : '');
    }
    $lines[] = '';
    $lines[] = 'Update their status in ' . SITE_URL . '/admin/ to stop these reminders.';
    send_mail($s['sales_email'], '[' . SITE_NAME . '] ' . count($rows) . ' leads waiting for a reply', implode("\n", $lines));
}

// 2. One-time follow-up to the lead
$sent = 0;
if (FOLLOWUP_AFTER_DAYS > 0) {
    $due = db()->prepare(
        "SELECT l.id, l.name, l.email, l.lead_type, p.title AS property
           FROM leads l LEFT JOIN properties p ON p.id = l.property_id
          WHERE l.status = 'new' AND l.email <> '' AND l.followup_sent_at IS NULL
            AND l.lead_type NOT IN ('newsletter', 'partner', 'alerts', 'career')
            AND l.created_at < (NOW() - INTERVAL ? DAY)
          LIMIT 100"
    );
    $due->execute([FOLLOWUP_AFTER_DAYS]);
    $mark = db()->prepare('UPDATE leads SET followup_sent_at = NOW() WHERE id = ?');
    foreach ($due->fetchAll() as $l) {
        $first = trim(explode(' ', $l['name'])[0]) ?: 'there';
        $body = "Hello $first,\n\nThank you again for your interest" . ($l['property'] ? ' in ' . $l['property'] : '') . ".\n\n"
            . "We want to make sure you have everything you need. Would you like to book an inspection (on-site or by live video), "
            . "receive the verification pack for your lawyer, or talk through the payment plans?\n\n"
            . 'Reply to this email, or chat with us on WhatsApp: https://wa.me/' . $s['whatsapp_number'] . "\n\n"
            . SITE_NAME . "\n" . SITE_URL . "\n";
        if (send_mail($l['email'], 'Following up on your enquiry', $body, $s['sales_email'])) {
            $mark->execute([$l['id']]);
            $sent++;
        }
    }
}

echo date('c') . ' digest:' . count($rows) . ' followups:' . $sent . PHP_EOL;
