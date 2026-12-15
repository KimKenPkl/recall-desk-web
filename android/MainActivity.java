package vn.kimken.recalldesk;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.Map;
import java.util.HashMap;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/index.html";
    private static final int OPEN = 1, SAVE = 2, MAX_BYTES = 50 * 1024 * 1024;
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private byte[] pending;
    private TextToSpeech speech;
    private String pendingSpeech;
    private boolean speechReady;

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) && uri.getPort() == -1;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setTextZoom(100);
        CookieManager.getInstance().setAcceptCookie(false);
        web.addJavascriptInterface(new DeviceFiles(), "RecallAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (request.isForMainFrame() && local(url) &&
                        ("/index.html".equals(url.getPath()) || "/".equals(url.getPath()))) return false;
                if (request.isForMainFrame() && request.hasGesture() && !local(url) && "https".equals(url.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, url)); }
                    catch (ActivityNotFoundException error) { tell("Không tìm thấy trình duyệt."); }
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (!local(url)) return null;
                String path = url.getPath();
                if ("/".equals(path)) path = "/index.html";
                if (path == null || !path.matches("/(?:vendor/)?[A-Za-z0-9_.-]+") || path.contains("..")) return missing();
                Map<String,String> headers = new HashMap<>();
                headers.put("X-Content-Type-Options", "nosniff");
                headers.put("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' https: blob: data:; img-src 'self' https: data: blob:; media-src 'self' blob:; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'");
                try {
                    String type = path.endsWith(".js") ? "application/javascript"
                        : path.endsWith(".wasm") ? "application/wasm"
                        : MimeTypeMap.getSingleton().getMimeTypeFromExtension(path.substring(path.lastIndexOf('.') + 1));
                    return new WebResourceResponse(type == null ? "application/octet-stream" : type,
                        "UTF-8", 200, "OK", headers, getAssets().open("web" + path));
                } catch (IOException error) { return missing(); }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                String[] accepted = params.getAcceptTypes();
                if (accepted.length > 0 && java.util.Arrays.stream(accepted).allMatch(type -> type.startsWith("image/"))) {
                    intent.setType("image/*").putExtra(Intent.EXTRA_MIME_TYPES, accepted);
                }
                try { startActivityForResult(intent, OPEN); }
                catch (ActivityNotFoundException error) { picker = null; callback.onReceiveValue(null); }
                return true;
            }
        });
        web.loadUrl(START);
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
    }

    private void tell(String text) { Toast.makeText(this, text, Toast.LENGTH_SHORT).show(); }

    private void speakEnglish(String text) {
        if (isDestroyed()) return;
        if (speechReady) {
            if (speech.speak(text, TextToSpeech.QUEUE_FLUSH, null, "recall-english") == TextToSpeech.ERROR)
                speechUnavailable();
            return;
        }
        pendingSpeech = text;
        if (speech != null) return;
        speech = new TextToSpeech(this, status -> web.post(() -> {
            if (isDestroyed()) return;
            speechReady = status == TextToSpeech.SUCCESS
                && speech.setLanguage(Locale.UK) >= TextToSpeech.LANG_AVAILABLE;
            String queued = pendingSpeech;
            pendingSpeech = null;
            if (!speechReady) {
                speech.shutdown();
                speech = null;
                speechUnavailable();
                return;
            }
            speech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) {}
                @Override public void onDone(String id) {}
                @Override public void onError(String id) { runOnUiThread(MainActivity.this::speechUnavailable); }
            });
            if (queued != null) speakEnglish(queued);
        }));
    }

    private void speechUnavailable() {
        if (!isDestroyed()) tell("Không phát được giọng Anh–Anh. Kiểm tra hoặc tải giọng English (United Kingdom) trong cài đặt Chuyển văn bản thành giọng nói.");
    }

    public final class DeviceFiles {
        @JavascriptInterface public void speakEnglish(String text) {
            if (text == null || text.trim().isEmpty() || text.length() > TextToSpeech.getMaxSpeechInputLength()) return;
            runOnUiThread(() -> MainActivity.this.speakEnglish(text));
        }

        @JavascriptInterface public void save(String name, String type, String encoded) {
            if (encoded == null || encoded.length() > ((MAX_BYTES + 2) / 3) * 4) {
                runOnUiThread(() -> tell("Tệp vượt quá giới hạn 50 MB.")); return;
            }
            final byte[] bytes;
            try { bytes = Base64.decode(encoded, Base64.DEFAULT); }
            catch (IllegalArgumentException error) { return; }
            if (bytes.length > MAX_BYTES) return;
            String safe = name == null ? "Recall Desk" : name.replaceAll("[^\\p{L}\\p{N} ._-]", "_");
            String mime = type != null && type.matches("[\\w.+-]+/[\\w.+-]+") ? type : "application/octet-stream";
            runOnUiThread(() -> {
                if (pending != null) { tell("Một tệp đang chờ lưu."); return; }
                pending = bytes;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(mime).putExtra(Intent.EXTRA_TITLE, safe.substring(0, Math.min(120, safe.length())));
                try { startActivityForResult(intent, SAVE); }
                catch (ActivityNotFoundException error) { pending = null; tell("Không mở được trình lưu tệp."); }
            });
        }
        @JavascriptInterface public void printPage() {
            runOnUiThread(() -> {
                PrintDocumentAdapter delegate = web.createPrintDocumentAdapter("Recall Desk");
                try {
                    getSystemService(PrintManager.class).print("Recall Desk", new PrintDocumentAdapter() {
                        @Override public void onStart() { delegate.onStart(); }
                        @Override public void onLayout(PrintAttributes oldAttrs, PrintAttributes newAttrs,
                                CancellationSignal signal, LayoutResultCallback callback, Bundle extras) {
                            delegate.onLayout(oldAttrs, newAttrs, signal, callback, extras);
                        }
                        @Override public void onWrite(PageRange[] pages, ParcelFileDescriptor destination,
                                CancellationSignal signal, WriteResultCallback callback) {
                            delegate.onWrite(pages, destination, signal, callback);
                        }
                        @Override public void onFinish() { delegate.onFinish(); finishPrint(); }
                    }, null);
                } catch (RuntimeException error) { finishPrint(); tell("Không mở được trình in."); }
            });
        }
    }

    private void finishPrint() {
        if (!isDestroyed()) web.evaluateJavascript("dispatchEvent(new Event('afterprint'))", null);
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        boolean document = uri != null && "content".equals(uri.getScheme());
        if (code == OPEN && picker != null) {
            picker.onReceiveValue(document ? new Uri[]{uri} : null);
            picker = null;
        }
        if (code == SAVE) {
            byte[] bytes = pending;
            pending = null;
            if (!document || bytes == null) return;
            new Thread(() -> {
                try (OutputStream stream = getContentResolver().openOutputStream(uri, "w")) {
                    if (stream == null) throw new IOException();
                    stream.write(bytes);
                    runOnUiThread(() -> tell("Đã lưu tệp."));
                } catch (IOException | SecurityException error) {
                    runOnUiThread(() -> tell("Không lưu được tệp."));
                }
            }, "Recall-export").start();
        }
    }

    @Override protected void onDestroy() {
        if (speech != null) speech.shutdown();
        if (picker != null) picker.onReceiveValue(null);
        web.removeJavascriptInterface("RecallAndroid");
        web.destroy();
        super.onDestroy();
    }
}
