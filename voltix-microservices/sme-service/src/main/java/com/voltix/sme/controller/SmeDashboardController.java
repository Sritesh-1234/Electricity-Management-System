

package com.voltix.sme.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.voltix.sme.dto.sme.SmeDashboardResponse;
import com.voltix.sme.service.SmeDashboardService;

@RestController
@RequestMapping("/api/sme/dashboard")
@CrossOrigin(origins = "http://localhost:4200")
public class SmeDashboardController {

    private final SmeDashboardService smeDashboardService;

    public SmeDashboardController(SmeDashboardService smeDashboardService) {
        this.smeDashboardService = smeDashboardService;
    }

    @GetMapping
    public ResponseEntity<SmeDashboardResponse> getDashboard() {
        SmeDashboardResponse response = smeDashboardService.getDashboard();
        return ResponseEntity.ok(response);
    }
}
