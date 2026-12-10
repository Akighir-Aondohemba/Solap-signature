<?php
/**
 * GET /api/inspection-days.php — upcoming group inspection days ("Inspection Saturdays").
 */
declare(strict_types=1);

require_once dirname(__DIR__) . '/lib/bootstrap.php';

run_api(function (): void {
    api_headers(['GET']);
    $rows = db()->query(
        'SELECT id, event_date, start_time, city, meeting_point, developments, capacity, notes
           FROM inspection_days WHERE is_active = 1 AND event_date >= CURDATE()
          ORDER BY event_date, start_time LIMIT 20'
    )->fetchAll();
    foreach ($rows as &$r) {
        $r['id'] = (int) $r['id'];
        $r['capacity'] = (int) $r['capacity'];
    }
    unset($r);
    json_response(['success' => true, 'data' => $rows], 200, 300);
});
