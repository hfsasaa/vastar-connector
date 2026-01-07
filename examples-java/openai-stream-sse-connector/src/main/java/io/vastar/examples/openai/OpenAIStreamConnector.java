package io.vastar.examples.openai;

import io.vastar.connector.sdk.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.yaml.snakeyaml.Yaml;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

public class OpenAIStreamConnector implements AutoCloseable {
    private static final Logger logger = LoggerFactory.getLogger(OpenAIStreamConnector.class);

    private final Config config;
    private final RuntimeClient client;

    public OpenAIStreamConnector(Config config) throws IOException {
        this.config = config;
        this.client = RuntimeClient.builder()
            .tenantId(config.runtime.tenantId)
            .workspaceId(config.runtime.workspaceId)
            .timeoutMs(config.getTimeoutMs())
            .build();
    }

    public static void main(String[] args) {
        logger.info("🚀 Gemini Connector Active via Vastar Runtime...");
        try {
            Config config = loadConfig();

            try (OpenAIStreamConnector connector = new OpenAIStreamConnector(config)) {
                // 1. Jalankan contoh standar (Streaming & Non-Streaming)
                connector.runExamples(); 

                // 2. JALANKAN LOAD TEST (Sesuai instruksi mentor)
                logger.info("============== MEMULAI LOAD TEST ==============");
                connector.startLoadTest(20, 5); // 20 request total, 5 jalan bersamaan
            }
            logger.info("✅ Semua proses selesai!");
        } catch (Exception e) {
            logger.error("❌ Error: {}", e.getMessage());
            System.exit(1);
        }
    }

    /**
     * Metode Load Test Concurrency untuk memvalidasi performa
     */
    public void startLoadTest(int totalRequests, int concurrencyLevel) {
        logger.info("🚀 Memulai Load Test: {} request, concurrency {}", totalRequests, concurrencyLevel);
        ExecutorService executor = Executors.newFixedThreadPool(concurrencyLevel);
        long startTime = System.currentTimeMillis();

        for (int i = 0; i < totalRequests; i++) {
            final int id = i;
            executor.execute(() -> {
                try {
                    ChatRequest req = ChatRequest.builder()
                        .model(config.getModel())
                        .addMessage("user", "Load test ping " + id)
                        .build();
                    sendChatRequest(req);
                    logger.info("✅ Request {} sukses", id);
                } catch (Exception e) {
                    logger.error("❌ Request {} gagal: {}", id, e.getMessage());
                }
            });
        }

        executor.shutdown();
        try {
            executor.awaitTermination(5, TimeUnit.MINUTES);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        long duration = System.currentTimeMillis() - startTime;
        logger.info("📊 Load Test Selesai dalam {} ms", duration);
    }

    private void runExamples() throws Exception {
        example2_NonStreamingChatCompletion();
        example3_InteractiveChat();
    }

    private void example2_NonStreamingChatCompletion() throws Exception {
        logger.info("Example 2: Non-Streaming Chat");
        ChatRequest chatRequest = ChatRequest.builder()
            .model(config.getModel())
            .addMessage("user", "What is the capital of France?")
            .build();
        sendChatRequest(chatRequest);
    }

    private void example3_InteractiveChat() throws Exception {
        logger.info("Example 3: Interactive Chat Simulation");
        ChatRequest chatRequest = ChatRequest.builder()
            .model(config.getModel())
            .addMessage("user", "Who won the FIFA World Cup 2022?")
            .build();
        sendChatRequest(chatRequest);
    }

    private String sendChatRequest(ChatRequest chatRequest) throws Exception {
    String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse";
    
    HTTPRequest request = HTTPRequest.builder()
        .method("POST")
        .url(url)
        .header("Content-Type", "application/json")
        .header("x-goog-api-key", config.getApiKey())
        .body(chatRequest.toJSON())
        .timeoutMs(config.getTimeoutMs())
        // TAMBAHKAN DUA BARIS DI BAWAH INI
        .tenantId(config.runtime.tenantId)
        .workspaceId(config.runtime.workspaceId)
        .build();

    HTTPResponse response = client.executeHTTP(request);

    if (!response.is2xx()) {
        throw new Exception("API Error " + response.getStatusCode() + ": " + response.getBodyAsString());
    }

    return ChatResponse.parseResponse(response.getBodyAsString());
}

    public static Config loadConfig() throws IOException {
        Yaml yaml = new Yaml();
        try (InputStream input = new FileInputStream("config.yaml")) {
            return Config.fromMap(yaml.load(input));
        }
    }

    @Override
    public void close() throws IOException {
        if (client != null) client.close();
    }

    static class Config {
        boolean useRealOpenai;
        OpenAIConfig openai;
        RuntimeConfig runtime;

        static Config fromMap(Map<String, Object> data) {
            Config config = new Config();
            config.useRealOpenai = (Boolean) data.get("use_real_openai");
            Map<String, Object> o = (Map<String, Object>) data.get("openai");
            config.openai = new OpenAIConfig();
            config.openai.apiKey = expandEnvVar((String) o.get("api_key"));
            config.openai.model = (String) o.get("model");
            config.openai.timeoutMs = (Integer) o.get("timeout_ms");
            Map<String, Object> r = (Map<String, Object>) data.get("runtime");
            config.runtime = new RuntimeConfig();
            config.runtime.tenantId = (String) r.get("tenant_id");
            config.runtime.workspaceId = (String) r.get("workspace_id");
            return config;
        }

        private static String expandEnvVar(String v) {
            if (v != null && v.startsWith("${")) return System.getenv(v.substring(2, v.length() - 1));
            return v;
        }

        String getApiKey() { return useRealOpenai ? openai.apiKey : "dummy"; }
        String getModel() { return useRealOpenai ? openai.model : "gemini-1.5-flash"; }
        int getTimeoutMs() { return useRealOpenai ? openai.timeoutMs : 10000; }
    }

    static class OpenAIConfig { String apiKey, model; int timeoutMs; }
    static class RuntimeConfig { String tenantId, workspaceId; }
}