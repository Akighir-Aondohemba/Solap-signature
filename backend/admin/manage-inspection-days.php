<?php
/**
 * Group inspection days ("Inspection Saturdays"): dates, meeting points and developments visited.
 * Shown on /inspection-days; registrations arrive as inspection leads.
 */
declare(strict_types=1);

require_once __DIR__ . '/_bootstrap.php';
require_login();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    if (post_str('action', 20) === 'delete') {
        db()->prepare('DELETE FROM inspection_days WHERE id = ?')->execute([post_int('id')]);
        flash('success', 'Inspection day deleted.');
        redirect('manage-inspection-days.php');
    }
    $date = post_date('event_date');
    $city = post_str('city', 60);
    $point = post_str('meeting_point', 255);
    if ($date === null || $city === '' || $point === '') {
        flash('error', 'Date, city and meeting point are required.');
        redirect('manage-inspection-days.php');
    }
    $data = [$date, post_str('start_time', 20) ?: '10:00', $city, $point, post_str('developments', 255), max(1, post_int('capacity', 20)), post_str('notes', 500), isset($_POST['is_active']) ? 1 : 0];
    if ($id = post_int('id')) {
        db()->prepare('UPDATE inspection_days SET event_date=?, start_time=?, city=?, meeting_point=?, developments=?, capacity=?, notes=?, is_active=? WHERE id=?')->execute([...$data, $id]);
    } else {
        db()->prepare('INSERT INTO inspection_days (event_date, start_time, city, meeting_point, developments, capacity, notes, is_active) VALUES (?,?,?,?,?,?,?,?)')->execute($data);
    }
    flash('success', 'Inspection day saved.');
    redirect('manage-inspection-days.php');
}

$editId = filter_var($_GET['edit'] ?? null, FILTER_VALIDATE_INT) ?: 0;
$days = db()->query(
    "SELECT d.*, (SELECT COUNT(*) FROM leads l WHERE l.lead_type = 'inspection' AND l.preferred_date = d.event_date AND l.message LIKE CONCAT('Group inspection%', d.city, '%')) AS booked
       FROM inspection_days d ORDER BY d.event_date DESC"
)->fetchAll();
$d = ['id' => 0, 'event_date' => '', 'start_time' => '10:00', 'city' => 'Abuja', 'meeting_point' => '', 'developments' => '', 'capacity' => 20, 'notes' => '', 'is_active' => 1];
foreach ($days as $row) {
    if ((int) $row['id'] === $editId) {
        $d = $row;
    }
}

admin_header('Inspection days', 'days');
?>
<h1>Group inspection days</h1>
<div class="card">
  <h2 style="margin-top:0"><?= $editId ? 'Edit inspection day' : 'Add an inspection day' ?></h2>
  <form method="post">
    <?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $d['id'] ?>">
    <div class="row">
      <div><label>Date *</label><input type="date" name="event_date" value="<?= e($d['event_date']) ?>" required></div>
      <div><label>Start time</label><input type="text" name="start_time" value="<?= e($d['start_time']) ?>" placeholder="10:00"></div>
      <div><label>City *</label><select name="city"><?php foreach (['Abuja', 'Lagos'] as $c): ?><option <?= $d['city'] === $c ? 'selected' : '' ?>><?= $c ?></option><?php endforeach; ?></select></div>
      <div><label>Capacity</label><input type="number" name="capacity" min="1" value="<?= (int) $d['capacity'] ?>"></div>
    </div>
    <div class="row"><div><label>Meeting / pickup point *</label><input type="text" name="meeting_point" value="<?= e($d['meeting_point']) ?>" required></div></div>
    <div class="row"><div><label>Developments visited <span class="hint">comma separated</span></label><input type="text" name="developments" value="<?= e($d['developments']) ?>"></div></div>
    <div class="row"><div><label>Notes for visitors</label><input type="text" name="notes" value="<?= e($d['notes']) ?>" placeholder="Transport provided. Allow about 3 hours."></div></div>
    <p><label class="inline"><input type="checkbox" name="is_active" <?= $d['is_active'] ? 'checked' : '' ?>> Show on the website</label></p>
    <button class="btn gold">Save</button> <?php if ($editId): ?><a class="btn ghost" href="manage-inspection-days.php">Cancel</a><?php endif; ?>
  </form>
</div>
<div class="table-wrap">
<table>
  <thead><tr><th>Date</th><th>City &amp; meeting point</th><th>Developments</th><th>Registered</th><th></th></tr></thead>
  <tbody>
  <?php if (!$days): ?><tr><td colspan="5">No inspection days yet.</td></tr><?php endif; ?>
  <?php foreach ($days as $row): ?>
    <tr>
      <td><?= e(date('D j M Y', strtotime($row['event_date']))) ?><br><span class="hint"><?= e($row['start_time']) ?><?= $row['is_active'] ? '' : ' · hidden' ?><?= $row['event_date'] < date('Y-m-d') ? ' · past' : '' ?></span></td>
      <td><strong><?= e($row['city']) ?></strong><br><span class="hint"><?= e($row['meeting_point']) ?></span></td>
      <td class="hint"><?= e($row['developments']) ?></td>
      <td><?= (int) $row['booked'] ?> / <?= (int) $row['capacity'] ?></td>
      <td><a class="btn sm ghost" href="?edit=<?= (int) $row['id'] ?>">Edit</a>
        <form method="post" class="inline" onsubmit="return confirm('Delete this inspection day?');"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $row['id'] ?>"><input type="hidden" name="action" value="delete"><button class="btn sm danger">Delete</button></form></td>
    </tr>
  <?php endforeach; ?>
  </tbody>
</table>
</div>
<?php
admin_footer();
