<?php
/*
 * UNIPRO: приём заказов из корзины.
 * Получает JSON (POST), проверяет данные, пишет журнал и отправляет заказ на почту и/или в Telegram.
 * Настройки: unipro-order.config.php (создайте из unipro-order.config.sample.php, в git он не попадает).
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function out($ok, $data = array(), $code = 200) {
	http_response_code($code);
	echo json_encode(array_merge(array('ok' => $ok), $data), JSON_UNESCAPED_UNICODE);
	exit;
}

$cfg = array('to' => '', 'from' => '', 'telegram_token' => '', 'telegram_chat' => '',
	'log' => true, 'max_per_10min' => 5, 'mail_envelope' => true);
$cfgFile = __DIR__ . '/unipro-unipro-order.config.php';
if (is_file($cfgFile)) {
	$c = include $cfgFile;
	if (is_array($c)) $cfg = array_merge($cfg, $c);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(false, array('error' => 'Метод не поддерживается'), 405);

/* запрос только с этого же сайта */
$host = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
foreach (array('HTTP_ORIGIN', 'HTTP_REFERER') as $h) {
	if (!empty($_SERVER[$h])) {
		$ph = parse_url($_SERVER[$h], PHP_URL_HOST);
		if ($ph && strcasecmp($ph, $host) !== 0) out(false, array('error' => 'Запрещено'), 403);
		break;
	}
}

$raw = file_get_contents('php://input');
if (strlen($raw) > 100000) out(false, array('error' => 'Слишком большой запрос'), 413);
$d = json_decode($raw, true);
if (!is_array($d)) out(false, array('error' => 'Некорректный запрос'), 400);

/* защита от ботов: скрытое поле должно быть пустым */
if (!empty($d['website'])) out(true, array('id' => '0'));

$name = trim(mb_substr(strip_tags((string)($d['name'] ?? '')), 0, 80));
$phone = trim(mb_substr(strip_tags((string)($d['phone'] ?? '')), 0, 30));
$digits = preg_replace('/\D+/', '', $phone);
$comment = trim(mb_substr(strip_tags((string)($d['comment'] ?? '')), 0, 500));
if (mb_strlen($name) < 2) out(false, array('error' => 'Укажите имя'), 422);
if (strlen($digits) < 10 || strlen($digits) > 15) out(false, array('error' => 'Укажите телефон для связи'), 422);

$items = $d['items'] ?? array();
if (!is_array($items) || !$items || count($items) > 50) out(false, array('error' => 'Корзина пуста'), 422);
$lines = array();
$total = 0;
foreach ($items as $it) {
	if (!is_array($it)) continue;
	$t = trim(mb_substr(strip_tags((string)($it['title'] ?? '')), 0, 200));
	$q = (int)($it['qty'] ?? 0);
	$p = (float)($it['price'] ?? 0);
	if ($t === '' || $q < 1 || $q > 999 || $p < 0 || $p > 10000000) continue;
	$lines[] = array('t' => $t, 'q' => $q, 'p' => $p, 's' => $q * $p);
	$total += $q * $p;
}
if (!$lines) out(false, array('error' => 'Корзина пуста'), 422);

/* не больше N заказов за 10 минут с одного IP */
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$rl = sys_get_temp_dir() . '/unipro_rl_' . md5($ip);
$hits = array();
if (is_file($rl)) {
	foreach (explode(',', (string)@file_get_contents($rl)) as $x) {
		if ((int)$x > time() - 600) $hits[] = (int)$x;
	}
}
if (count($hits) >= (int)$cfg['max_per_10min']) out(false, array('error' => 'Слишком много заказов подряд, попробуйте позже'), 429);
$hits[] = time();
@file_put_contents($rl, implode(',', $hits));

/* текст заказа */
$id = date('ymd-His') . '-' . substr(md5(uniqid('', true)), 0, 4);
$fmt = function ($n) { return number_format($n, 0, ',', ' '); };
$body = "Новый заказ №$id\nДата: " . date('d.m.Y H:i') . "\n\nИмя: $name\nТелефон: $phone\n";
if ($comment !== '') $body .= "Комментарий: $comment\n";
$body .= "\nТовары:\n";
foreach ($lines as $i => $l) {
	$body .= ($i + 1) . '. ' . $l['t'] . ' — ' . $l['q'] . ' шт. × ' . $fmt($l['p']) . ' ₽ = ' . $fmt($l['s']) . " ₽\n";
}
$body .= "\nИтого: " . $fmt($total) . " ₽\n(цены переданы со страницы, проверьте их по каталогу)\n\nСтраница: " . ($_SERVER['HTTP_REFERER'] ?? '-') . "\nIP: $ip\n";

/* журнал: заказ сохраняется на сервере, даже если письмо не ушло */
if (!empty($cfg['log'])) {
	$dir = __DIR__ . '/unipro-orders';
	if (!is_dir($dir)) @mkdir($dir, 0755, true);
	$ht = $dir . '/.htaccess';
	if (!is_file($ht)) @file_put_contents($ht, "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
	@file_put_contents($dir . '/' . date('Y-m') . '.log', $body . "\n----------------------------------------\n", FILE_APPEND | LOCK_EX);
}

$to = array();
foreach (explode(',', (string)$cfg['to']) as $m) {
	$m = trim($m);
	if ($m !== '' && filter_var($m, FILTER_VALIDATE_EMAIL)) $to[] = $m;
}
$tg = ($cfg['telegram_token'] !== '' && $cfg['telegram_chat'] !== '');
if (!$to && !$tg) out(false, array('error' => 'Приём заказов пока не настроен. Позвоните нам.'), 503);

$sent = false;

/* письмо */
if ($to) {
	$site = preg_replace('/^www\./', '', $host);
	$from = $cfg['from'] !== '' ? $cfg['from'] : 'noreply@' . $site;
	$subject = '=?UTF-8?B?' . base64_encode("Заказ №$id с сайта") . '?=';
	$headers = "From: =?UTF-8?B?" . base64_encode('Магазин UNIPRO') . "?= <$from>\r\n"
		. "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n";
	$extra = (!empty($cfg['mail_envelope']) && filter_var($from, FILTER_VALIDATE_EMAIL)) ? '-f' . $from : '';
	if (@mail(implode(',', $to), $subject, $body, $headers, $extra)) $sent = true;
}

/* Telegram */
if ($tg) {
	$url = 'https://api.telegram.org/bot' . $cfg['telegram_token'] . '/sendMessage';
	$post = http_build_query(array('chat_id' => $cfg['telegram_chat'], 'text' => mb_substr($body, 0, 4000), 'disable_web_page_preview' => 1));
	$ok = false;
	if (function_exists('curl_init')) {
		$ch = curl_init($url);
		curl_setopt_array($ch, array(CURLOPT_POST => 1, CURLOPT_POSTFIELDS => $post, CURLOPT_RETURNTRANSFER => 1, CURLOPT_TIMEOUT => 8));
		$res = curl_exec($ch);
		$ok = ($res !== false && curl_getinfo($ch, CURLINFO_HTTP_CODE) === 200);
		curl_close($ch);
	} else {
		$ctx = stream_context_create(array('http' => array('method' => 'POST', 'header' => "Content-Type: application/x-www-form-urlencoded\r\n", 'content' => $post, 'timeout' => 8)));
		$ok = (@file_get_contents($url, false, $ctx) !== false);
	}
	if ($ok) $sent = true;
}

if ($sent) out(true, array('id' => $id));
out(false, array('error' => 'Не удалось отправить заказ. Позвоните нам или попробуйте позже.'), 502);
