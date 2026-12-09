package com.ashevents.controller;

import com.ashevents.model.BookingStatus;
import com.ashevents.model.EnquiryEntity;
import com.ashevents.repository.EnquiryRepository;
import com.ashevents.repository.ServiceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Phase 4 Admin Operations Controller.
 * Secure with Spring Security (Admin role / Bearer token) before deploying publicly.
 */
@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class AdminCatalogController {
    private final EnquiryRepository enquiryRepository;
    private final ServiceRepository serviceRepository;

    public AdminCatalogController(
            EnquiryRepository enquiryRepository,
            ServiceRepository serviceRepository
    ) {
        this.enquiryRepository = enquiryRepository;
        this.serviceRepository = serviceRepository;
    }

    @GetMapping("/overview")
    public Map<String, Object> getDashboardOverview() {
        List<EnquiryEntity> all = enquiryRepository.findAllByOrderByCreatedAtDesc();
        long pending = all.stream().filter(e -> e.getStatus() == BookingStatus.PENDING).count();
        long confirmed = all.stream().filter(e -> e.getStatus() == BookingStatus.CONFIRMED).count();
        long completed = all.stream().filter(e -> e.getStatus() == BookingStatus.COMPLETED).count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("total", all.size());
        summary.put("pending", pending);
        summary.put("confirmed", confirmed);
        summary.put("completed", completed);
        summary.put("enquiries", all);
        return summary;
    }

    @DeleteMapping("/services/{id}")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        if (!serviceRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        serviceRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
