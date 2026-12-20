<?php
/**
 * Solap Signature — central configuration.
 *
 * Edit the values below for your cPanel account. Every value can also be set
 * through an environment variable of the same name (useful for local dev).
 *
 * This folder is blocked from the web by config/.htaccess and the root .htaccess.
 */
declare(strict_types=1);

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    exit;
}

$env = static fn(string $key, $default) => (getenv($key) !== false && getenv($key) !== '') ? getenv($key) : $default;

// ---------------------------------------------------------------- Environment
define('APP_ENV', $env('APP_ENV', 'production'));            // 'production' | 'development'

// ---------------------------------------------------------------- Database (cPanel > MySQL Databases)
define('DB_HOST', $env('DB_HOST', 'localhost'));
define('DB_PORT', (int) $env('DB_PORT', 3306));
define('DB_NAME', $env('DB_NAME', 'cpaneluser_solap'));
define('DB_USER', $env('DB_USER', 'cpaneluser_solap'));
define('DB_PASS', $env('DB_PASS', 'CHANGE_ME'));

// ---------------------------------------------------------------- Site
define('SITE_URL', rtrim($env('SITE_URL', 'https://www.solapsignature.com'), '/')); // no trailing slash
define('SITE_NAME', 'Solap Signature');
define('LEGAL_NAME', 'Solap Signature Properties Limited');
define('DEFAULT_OG_IMAGE', '/images/og-default.png');

// ---------------------------------------------------------------- Admin
// Generate a hash with:  php -r "echo password_hash('your-strong-password', PASSWORD_DEFAULT), PHP_EOL;"
// Login is disabled while this is empty.
define('ADMIN_USERNAME', $env('ADMIN_USERNAME', 'admin'));
define('ADMIN_PASSWORD_HASH', $env('ADMIN_PASSWORD_HASH', ''));

// ---------------------------------------------------------------- Sales contact (defaults; editable in /admin)
define('WHATSAPP_NUMBER', $env('WHATSAPP_NUMBER', '2349122650173'));  // business WhatsApp, international format, digits only
define('SALES_PHONE', $env('SALES_PHONE', '+234 708 232 6409'));        // main number for "Call" buttons
define('SALES_PHONES', $env('SALES_PHONES', '+234 708 232 6409, +234 703 350 1954, +234 912 265 0173')); // all numbers shown on the site
define('SALES_EMAIL', $env('SALES_EMAIL', 'solapsignature@gmail.com'));   // shown on the site and receives lead notifications
define('OFFICE_ADDRESS', $env('OFFICE_ADDRESS', 'No. 50, Mambolo Street, Wuse Zone 2, Abuja, FCT'));
define('MAIL_FROM', $env('MAIL_FROM', 'no-reply@solapsignature.com'));    // must be a mailbox on YOUR domain (not Gmail), or emails land in spam

// ---------------------------------------------------------------- Lead follow-up
define('LEAD_CONFIRMATION_EMAIL', true); // email every lead who gives an address a "we received your request" reply
define('FOLLOWUP_AFTER_DAYS', (int) $env('FOLLOWUP_AFTER_DAYS', 3)); // cron: follow-up email to leads still "new" after N days (0 = off)
define('SALES_DIGEST_AFTER_HOURS', 24); // cron: daily digest to sales of leads still "new" after this many hours

// ---------------------------------------------------------------- Social profiles (used in structured data)
// Full URLs. Leave empty to omit.
define('SOCIAL_LINKS', array_values(array_filter([
    $env('INSTAGRAM_URL', 'https://www.instagram.com/solapsignature'),
    $env('FACEBOOK_URL', 'https://www.facebook.com/share/1KtTrnBG3a/'),
    $env('X_URL', 'https://x.com/solapgroup'),
    $env('LINKEDIN_URL', ''),
    $env('YOUTUBE_URL', 'https://www.youtube.com/@solapsignature'),
    $env('TIKTOK_URL', 'https://www.tiktok.com/@solapsignature'),
])));

// ---------------------------------------------------------------- Currency (default; editable in /admin)
define('USD_RATE', (float) $env('USD_RATE', 1500));  // ₦ per 1 US$
define('GBP_RATE', (float) $env('GBP_RATE', 1950));  // ₦ per £1
define('EUR_RATE', (float) $env('EUR_RATE', 1700));  // ₦ per €1
define('CAD_RATE', (float) $env('CAD_RATE', 1080));  // ₦ per C$1

// ---------------------------------------------------------------- Booking (optional, editable in /admin)
// A Calendly / Cal.com link where buyers pick a video-inspection slot. Leave empty to hide.
define('BOOKING_URL', $env('BOOKING_URL', ''));

// ---------------------------------------------------------------- Paths
define('PUBLIC_ROOT', dirname(__DIR__));                  // public_html
define('UPLOAD_DIR', PUBLIC_ROOT . '/uploads');
define('UPLOAD_URL', '/uploads');
define('MAX_IMAGE_BYTES', 5 * 1024 * 1024);
define('MAX_PDF_BYTES', 15 * 1024 * 1024);
// CVs from /careers: stored outside the public uploads folder, in a directory the web server refuses to serve.
define('CV_DIR', PUBLIC_ROOT . '/private/cvs');
define('MAX_CV_BYTES', 5 * 1024 * 1024);
define('APP_SHELL_FILE', PUBLIC_ROOT . '/app-shell.html'); // written by the frontend build

// ---------------------------------------------------------------- API
// Origins allowed to call the API from a browser (same-origin requests always work).
define('ALLOWED_ORIGINS', array_filter(array_map('trim', explode(',', (string) $env(
    'ALLOWED_ORIGINS',
    'https://www.solapsignature.com,https://solapsignature.com,http://localhost:5173'
)))));
define('LEAD_RATE_LIMIT', 5);          // max lead submissions ...
define('LEAD_RATE_WINDOW_MIN', 10);    // ... per IP per this many minutes
