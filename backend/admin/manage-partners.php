<?php
/**
 * Realtor / referral partners: review applications, issue referral codes,
 * see how many leads each partner has sent.
 */
declare(strict_types=1);

require_once __DIR__ . '/_bootstrap.php';
require_login();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $id = post_int('id');
    $action = post_str('action', 20);
    if ($action === 'save') {
        $code = strtoupper(preg_replace('/[^A-Za-z0-9\-]/', '', post_str('code', 40)) ?? '');
        $status = post_str('status', 10);
        if (!in_array($status, ['pending', 'active', 'inactive'], true)) {
            $status = 'pending';
        }
        if ($status === 'active' && $code === '') {
            flash('error', 'Give the partner a referral code before activating them.');
            redirect('manage-partners.php');
        }
        $dupe = db()->prepare('SELECT id FROM partners WHERE code = ? AND id <> ?');
        $dupe->execute([$code, $id]);
        if ($code !== '' && $dupe->fetchColumn()) {
            flash('error', "The code $code is already used by another partner.");
            redirect('manage-partners.php');
        }
        db()->prepare('UPDATE partners SET code = ?, status = ?, commission_note = ? WHERE id = ?')
            ->execute([$code !== '' ? $code : null, $status, post_str('commission_note', 255), $id]);
        flash('success', 'Partner updated.' . ($status === 'active' ? " Send them their link: " . SITE_URL . "/?ref=$code" : ''));
    } elseif ($action === 'delete') {
        db()->prepare('DELETE FROM partners WHERE id = ?')->execute([$id]);
        flash('success', 'Partner removed. Their past referrals stay on the leads.');
    }
    redirect('manage-partners.php');
}

$partners = db()->query(
    "SELECT pa.*,
            (SELECT COUNT(*) FROM leads l WHERE pa.code IS NOT NULL AND l.referral_code = pa.code) AS referrals,
            (SELECT COUNT(*) FROM leads l WHERE pa.code IS NOT NULL AND l.referral_code = pa.code AND l.status = 'won') AS won
       FROM partners pa ORDER BY FIELD(pa.status, 'pending', 'active', 'inactive'), pa.created_at DESC"
)->fetchAll();
$unknown = db()->query(
    "SELECT l.referral_code, COUNT(*) n FROM leads l
      WHERE l.referral_code <> '' AND l.referral_code NOT IN (SELECT code FROM partners WHERE code IS NOT NULL)
      GROUP BY l.referral_code"
)->fetchAll();

admin_header('Partners', 'partners');
?>
<h1>Referral partners</h1>
<p class="hint">Applications from <a href="/partners" target="_blank" rel="noopener">/partners</a> appear here as <em>pending</em>.
  Give each approved partner a short code (e.g. <code>ADA01</code>) and set them <em>active</em>; their link is <code><?= e(SITE_URL) ?>/?ref=CODE</code>.
  Any enquiry made after someone opens that link is tagged with the code.</p>
<div class="table-wrap">
<table>
  <thead><tr><th>Partner</th><th>Contact</th><th>Code &amp; status</th><th>Referrals</th><th></th></tr></thead>
  <tbody>
  <?php if (!$partners): ?><tr><td colspan="5">No partner applications yet.</td></tr><?php endif; ?>
  <?php foreach ($partners as $pa): ?>
    <tr>
      <td><strong><?= e($pa['name']) ?></strong><?= $pa['company'] ? '<br><span class="hint">' . e($pa['company']) . '</span>' : '' ?><br><span class="hint">Applied <?= e(date('j M Y', strtotime($pa['created_at']))) ?><?= $pa['city'] ? ' · ' . e($pa['city']) : '' ?></span></td>
      <td><?= e($pa['phone']) ?><br><a href="mailto:<?= e($pa['email']) ?>"><?= e($pa['email']) ?></a></td>
      <td>
        <form method="post" style="display:grid;gap:6px;max-width:260px">
          <?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $pa['id'] ?>"><input type="hidden" name="action" value="save">
          <input type="text" name="code" value="<?= e((string) $pa['code']) ?>" placeholder="CODE" aria-label="Referral code">
          <select name="status" aria-label="Status">
            <?php foreach (['pending', 'active', 'inactive'] as $st): ?><option value="<?= $st ?>" <?= $pa['status'] === $st ? 'selected' : '' ?>><?= ucfirst($st) ?></option><?php endforeach; ?>
          </select>
          <input type="text" name="commission_note" value="<?= e($pa['commission_note']) ?>" placeholder="Commission terms (internal note)" aria-label="Commission note">
          <button class="btn sm">Save</button>
        </form>
        <?php if ($pa['status'] === 'active' && $pa['code']): ?><p class="hint">Link: <?= e(SITE_URL) ?>/?ref=<?= e($pa['code']) ?></p><?php endif; ?>
      </td>
      <td><?= (int) $pa['referrals'] ?> leads<br><span class="hint"><?= (int) $pa['won'] ?> won</span></td>
      <td>
        <form method="post" onsubmit="return confirm('Remove this partner?');"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $pa['id'] ?>"><input type="hidden" name="action" value="delete"><button class="btn sm danger">Remove</button></form>
      </td>
    </tr>
  <?php endforeach; ?>
  </tbody>
</table>
</div>
<?php if ($unknown): ?>
  <h2>Referral codes not matching any partner</h2>
  <p class="hint"><?php foreach ($unknown as $u): ?><span class="badge"><?= e($u['referral_code']) ?>: <?= (int) $u['n'] ?></span> <?php endforeach; ?></p>
<?php endif;
admin_footer();
