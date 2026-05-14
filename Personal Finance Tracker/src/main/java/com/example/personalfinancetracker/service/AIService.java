package com.example.personalfinancetracker.service;

import com.example.personalfinancetracker.dto.FinancialSummary;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AIService {

    @Value("${anthropic.api.key:}")
    private String apiKey;

    @Value("${anthropic.api.url:https://api.anthropic.com/v1/messages}")
    private String apiUrl;

    @Value("${anthropic.model:claude-sonnet-4-6}")
    private String model;

    private final TransactionService transactionService;
    private final ObjectMapper objectMapper;

    private static final String SYSTEM_PROMPT = """
            You are a personal finance advisor integrated into a Personal Finance Tracker application.
            You have access to the user's financial data including their income, expenses, and transaction history.
            Provide clear, concise, and actionable financial advice. Keep responses friendly and practical.
            Format numbers as currency (e.g., $1,234.56). Use bullet points for lists.
            Focus on budgeting, saving strategies, spending patterns, and financial goals.
            """;

    public String chat(String userMessage) {
        if (apiKey == null || apiKey.isBlank()) {
            return "AI service is not configured. Please set `anthropic.api.key` in your local application properties.";
        }
        try {
            FinancialSummary summary = transactionService.getSummary();
            String financialContext = buildFinancialContext(summary);

            String fullUserMessage = financialContext + "\n\nUser question: " + userMessage;

            Map<String, Object> body = Map.of(
                    "model", model,
                    "max_tokens", 1024,
                    "system", SYSTEM_PROMPT,
                    "messages", List.of(Map.of("role", "user", "content", fullUserMessage))
            );

            String jsonBody = objectMapper.writeValueAsString(body);

            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl))
                    .header("Content-Type", "application/json")
                    .header("x-api-key", apiKey)
                    .header("anthropic-version", "2023-06-01")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                Map<?, ?> responseMap = objectMapper.readValue(response.body(), Map.class);
                List<?> content = (List<?>) responseMap.get("content");
                if (content != null && !content.isEmpty()) {
                    Map<?, ?> firstBlock = (Map<?, ?>) content.get(0);
                    return (String) firstBlock.get("text");
                }
            } else if (response.statusCode() == 401) {
                return "AI service is not configured. Please set a valid Anthropic API key in application.properties.";
            }

            return "Sorry, I could not get a response from the AI service at this time. Please try again later.";

        } catch (Exception e) {
            return "AI service error: " + e.getMessage();
        }
    }

    public String generateInsights() {
        if (apiKey == null || apiKey.isBlank()) {
            return "AI insights are not available. Please configure your Anthropic API key in application-local.properties.";
        }
        try {
            FinancialSummary summary = transactionService.getSummary();
            String financialContext = buildFinancialContext(summary);

            String prompt = financialContext + "\n\nPlease analyze my financial data and provide:\n" +
                    "1. A brief assessment of my financial health\n" +
                    "2. Top 3 spending insights\n" +
                    "3. Specific recommendations to improve my finances\n" +
                    "4. Savings tips based on my current patterns";

            Map<String, Object> body = Map.of(
                    "model", model,
                    "max_tokens", 1500,
                    "system", SYSTEM_PROMPT,
                    "messages", List.of(Map.of("role", "user", "content", prompt))
            );

            String jsonBody = objectMapper.writeValueAsString(body);

            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl))
                    .header("Content-Type", "application/json")
                    .header("x-api-key", apiKey)
                    .header("anthropic-version", "2023-06-01")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                Map<?, ?> responseMap = objectMapper.readValue(response.body(), Map.class);
                List<?> content = (List<?>) responseMap.get("content");
                if (content != null && !content.isEmpty()) {
                    Map<?, ?> firstBlock = (Map<?, ?>) content.get(0);
                    return (String) firstBlock.get("text");
                }
            } else if (response.statusCode() == 401) {
                return "AI insights are not available. Please configure your Anthropic API key in application.properties.";
            }

            return "Could not generate insights at this time.";

        } catch (Exception e) {
            return "Error generating insights: " + e.getMessage();
        }
    }

    private String buildFinancialContext(FinancialSummary summary) {
        StringBuilder sb = new StringBuilder();
        sb.append("=== MY FINANCIAL DATA ===\n");
        sb.append("Total Income: $").append(summary.getTotalIncome()).append("\n");
        sb.append("Total Expenses: $").append(summary.getTotalExpenses()).append("\n");
        sb.append("Net Balance: $").append(summary.getNetBalance()).append("\n");
        sb.append("Savings Rate: ").append(summary.getSavingsRate()).append("%\n\n");

        if (!summary.getExpensesByCategory().isEmpty()) {
            sb.append("Expenses by Category:\n");
            summary.getExpensesByCategory().forEach((cat, amt) ->
                    sb.append("  - ").append(cat).append(": $").append(amt).append("\n"));
        }

        if (!summary.getIncomeByCategory().isEmpty()) {
            sb.append("\nIncome by Category:\n");
            summary.getIncomeByCategory().forEach((cat, amt) ->
                    sb.append("  - ").append(cat).append(": $").append(amt).append("\n"));
        }

        if (!summary.getMonthlyExpenses().isEmpty()) {
            sb.append("\nRecent Monthly Expenses:\n");
            summary.getMonthlyExpenses().stream().limit(3).forEach(m ->
                    sb.append("  - ").append(m.getMonthLabel()).append(": $").append(m.getTotal()).append("\n"));
        }

        return sb.toString();
    }
}
