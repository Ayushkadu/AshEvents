package com.ashevents.controller;

import com.ashevents.model.ServiceEntity;
import com.ashevents.repository.ServiceRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:3000}")
public class ServiceCatalogController {
    private final ServiceRepository serviceRepository;

    public ServiceCatalogController(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    @GetMapping
    public List<ServiceEntity> getAllServices() {
        return serviceRepository.findAllByIsActiveTrueOrderByDisplayOrderAsc();
    }
}
