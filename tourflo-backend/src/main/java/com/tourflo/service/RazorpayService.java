package com.tourflo.service;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;

@Service
public class RazorpayService {

    @Value("${razorpay.key.id:}")
    private String keyId;

    @Value("${razorpay.key.secret:}")
    private String keySecret;

    @Value("${razorpay.base-url:https://api.razorpay.com/v1}")
    private String baseUrl;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder().build();

    public RazorpayService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public String getKeyId() {
        ensureConfigured();
        return keyId;
    }

    public Map<String, Object> createOrder(long amountPaise, String receipt,
                                           Map<String, String> notes) {
        ensureConfigured();
        return send("POST", "/orders", Map.of(
                "amount", amountPaise,
                "currency", "INR",
                "receipt", receipt,
                "notes", notes
        ));
    }

    public Map<String, Object> fetchPayment(String paymentId) {
        return send("GET", "/payments/" + safePathSegment(paymentId), null);
    }

    public Map<String, Object> capturePayment(String paymentId, long amountPaise) {
        return send("POST", "/payments/" + safePathSegment(paymentId) + "/capture",
                Map.of("amount", amountPaise, "currency", "INR"));
    }

    public Map<String, Object> createFullRefund(String paymentId, long amountPaise,
                                                String receipt) {
        return send("POST", "/payments/" + safePathSegment(paymentId) + "/refund",
                Map.of("amount", amountPaise, "receipt", receipt));
    }

    public boolean verifyPaymentSignature(String storedOrderId, String paymentId,
                                          String suppliedSignature) {
        ensureConfigured();
        if (isBlank(storedOrderId) || isBlank(paymentId) || isBlank(suppliedSignature)) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal((storedOrderId + "|" + paymentId)
                    .getBytes(StandardCharsets.UTF_8));
            String expected = HexFormat.of().formatHex(digest);
            return MessageDigest.isEqual(
                    expected.getBytes(StandardCharsets.US_ASCII),
                    suppliedSignature.trim().toLowerCase().getBytes(StandardCharsets.US_ASCII)
            );
        } catch (GeneralSecurityException ex) {
            throw new IllegalStateException("Unable to verify Razorpay payment signature.", ex);
        }
    }

    private Map<String, Object> send(String method, String path, Map<String, ?> body) {
        ensureConfigured();
        String credentials = keyId + ":" + keySecret;
        String authorization = "Basic " + Base64.getEncoder()
                .encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        HttpRequest.Builder builder = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl + path))
                .header("Authorization", authorization)
                .header("Content-Type", "application/json")
                .header("Accept", "application/json");

        try {
            if ("GET".equalsIgnoreCase(method)) {
                builder.GET();
            } else {
                String json = objectMapper.writeValueAsString(body == null ? Map.of() : body);
                builder.method(method, HttpRequest.BodyPublishers.ofString(json));
            }

            HttpResponse<String> response = httpClient.send(
                    builder.build(), HttpResponse.BodyHandlers.ofString());

            Map<String, Object> parsed = response.body() == null || response.body().isBlank()
                    ? Map.of()
                    : objectMapper.readValue(response.body(), new TypeReference<Map<String, Object>>() {});

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                Object error = parsed.get("error");
                String description = "Razorpay request failed (HTTP " + response.statusCode() + ")";
                if (error instanceof Map<?, ?> errorMap && errorMap.get("description") != null) {
                    description = String.valueOf(errorMap.get("description"));
                }
                throw new RazorpayApiException(response.statusCode(), description);
            }
            return parsed;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Razorpay request was interrupted.", ex);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not communicate with Razorpay.", ex);
        }
    }

    private void ensureConfigured() {
        if (isBlank(keyId) || isBlank(keySecret)) {
            throw new IllegalStateException(
                    "Razorpay test credentials are missing. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
            );
        }
    }

    private static String safePathSegment(String value) {
        if (isBlank(value) || !value.matches("[A-Za-z0-9_]+")) {
            throw new IllegalArgumentException("Invalid Razorpay identifier.");
        }
        return value;
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    public static class RazorpayApiException extends RuntimeException {
        private final int statusCode;

        public RazorpayApiException(int statusCode, String message) {
            super(message);
            this.statusCode = statusCode;
        }

        public int getStatusCode() {
            return statusCode;
        }
    }
}
