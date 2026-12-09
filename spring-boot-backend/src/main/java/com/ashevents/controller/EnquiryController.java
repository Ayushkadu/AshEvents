package com.ashevents.controller;

import com.ashevents.dto.EnquiryCreateRequest;
import com.ashevents.dto.EnquiryStatusUpdateRequest;
import com.ashevents.model.BookingStatus;
import com.ashevents.model.EnquiryEntity;
import com.ashevents.service.EnquiryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enquiries")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class EnquiryController {
    private final EnquiryService enquiryService;

    public EnquiryController(EnquiryService enquiryService) {
        this.enquiryService = enquiryService;
    }

    @GetMapping
    public List<EnquiryEntity> listEnquiries(@RequestParam(required = false) BookingStatus status) {
        return enquiryService.listEnquiries(status);
    }

    @PostMapping
    public ResponseEntity<EnquiryEntity> submitEnquiry(@Valid @RequestBody EnquiryCreateRequest request) {
        EnquiryEntity created = enquiryService.createPendingEnquiry(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/status")
    public EnquiryEntity updateEnquiryStatus(
            @PathVariable Long id,
            @Valid @RequestBody EnquiryStatusUpdateRequest request
    ) {
        return enquiryService.updateStatus(id, request);
    }
}
