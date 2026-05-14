package com.example.personalfinancetracker.controller;

import com.example.personalfinancetracker.dto.AIRequest;
import com.example.personalfinancetracker.service.AIService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AIController {

    private final AIService aiService;

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(@Valid @RequestBody AIRequest request) {
        String reply = aiService.chat(request.getMessage());
        return ResponseEntity.ok(Map.of("reply", reply));
    }

    @GetMapping("/insights")
    public ResponseEntity<Map<String, String>> getInsights() {
        String insights = aiService.generateInsights();
        return ResponseEntity.ok(Map.of("insights", insights));
    }
}
