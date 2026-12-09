package com.ashevents.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public class EnquiryCreateRequest {
    @NotBlank(message = "Customer name is required")
    @Size(min = 2, max = 120)
    private String customerName;

    @NotBlank(message = "Mobile number is required")
    @Pattern(regexp = "^(\\+?91|0)?[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
    private String mobileNumber;

    @Email(message = "Enter a valid email address")
    private String email;

    @NotBlank(message = "Main service slug is required")
    private String mainServiceId;

    @NotBlank(message = "Subcategory name is required")
    private String subcategoryName;

    @NotNull(message = "Event date is required")
    @FutureOrPresent(message = "Event date cannot be in the past")
    private LocalDate eventDate;

    @NotBlank(message = "Event location is required")
    private String eventLocation;

    @NotBlank(message = "Event type is required")
    private String eventType;

    private String description;

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMainServiceId() { return mainServiceId; }
    public void setMainServiceId(String mainServiceId) { this.mainServiceId = mainServiceId; }
    public String getSubcategoryName() { return subcategoryName; }
    public void setSubcategoryName(String subcategoryName) { this.subcategoryName = subcategoryName; }
    public LocalDate getEventDate() { return eventDate; }
    public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
    public String getEventLocation() { return eventLocation; }
    public void setEventLocation(String eventLocation) { this.eventLocation = eventLocation; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
