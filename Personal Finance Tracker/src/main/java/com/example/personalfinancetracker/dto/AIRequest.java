package com.example.personalfinancetracker.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AIRequest {

    @NotBlank(message = "Message is required")
    private String message;
}
