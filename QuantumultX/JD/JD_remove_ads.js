// 京东开屏响应处理。仅匹配带有开屏次数的 images 响应。
(function () {
  var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function decodeBase64(input) {
    var bits = 0, buffer = 0, bytes = "";
    for (var i = 0; i < input.length && input[i] !== "="; i++) {
      buffer = (buffer << 6) | alphabet.indexOf(input[i]);
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        bytes += String.fromCharCode((buffer >> bits) & 255);
      }
    }
    return decodeURIComponent(escape(bytes));
  }
  function encodeBase64(input) {
    var bytes = unescape(encodeURIComponent(input));
    var output = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes.charCodeAt(i), b = bytes.charCodeAt(i + 1), c = bytes.charCodeAt(i + 2);
      output += alphabet[a >> 2] + alphabet[((a & 3) << 4) | (isNaN(b) ? 0 : b >> 4)];
      output += isNaN(b) ? "=" : alphabet[((b & 15) << 2) | (isNaN(c) ? 0 : c >> 6)];
      output += isNaN(c) ? "=" : alphabet[c & 63];
    }
    return output;
  }
  var result = {};
  try {
    var body = $response.body;
    if (typeof body !== "string" || !body || body.length > 2000000) {
      $done(result);
      return;
    }
    var encoded = false;
    var payload;
    try {
      payload = JSON.parse(body);
    } catch (_) {
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(body) || body.length % 4 !== 0) throw new Error("unknown response");
      payload = JSON.parse(decodeBase64(body));
      encoded = true;
    }
    var target = payload && payload.data && typeof payload.data === "object" ? payload.data : payload;
    var oldStart = /[?&]functionId=start(?:&|$)/.test($request.url);
    if (target && !Array.isArray(target) && typeof target === "object" && Array.isArray(target.images) && (oldStart || typeof target.showTimesDaily === "number")) {
      if (target.images.length || (oldStart && target.showTimesDaily !== 0) || (target.showTimesDaily !== undefined && target.showTimesDaily !== 0)) {
        target.images = [];
        if (oldStart || target.showTimesDaily !== undefined) target.showTimesDaily = 0;
        var updated = JSON.stringify(payload);
        result.body = encoded ? encodeBase64(updated) : updated;
      }
    }
  } catch (_) {
    // 未识别的响应保持原样。
  }
  $done(result);
})();
