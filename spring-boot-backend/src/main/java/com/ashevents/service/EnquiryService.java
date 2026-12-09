package com.ashevents.service;

import com.ashevents.dto.EnquiryCreateRequest;
import com.ashevents.dto.EnquiryStatusUpdateRequest;
import com.ashevents.model.BookingStatus;
import com.ashevents.model.EnquiryEntity;
import com.ashevents.model.ServiceEntity;
import com.ashevents.repository.EnquiryRepository;
import com.ashevents.repository.ServiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.List;

@Service
public class EnquiryService {
    private final EnquiryRepository enquiryRepository;
    private final ServiceRepository serviceRepository;

    public EnquiryService(EnquiryRepository enquiryRepository, ServiceRepository serviceRepository) {
        this.enquiryRepository = enquiryRepository;
        this.serviceRepository = serviceRepository;
    }

    @Transactional
    public EnquiryEntity createPendingEnquiry(EnquiryCreateRequest request) {
        ServiceEntity service = serviceRepository.findBySlug(request.getMainServiceId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid main service selected."));

        boolean validSubcategory = service.getSubcategories().stream()
                .anyMatch(sub -> sub.getName().equalsIgnoreCase(request.getSubcategoryName().trim()));
        if (!validSubcategory) {
            throw new IllegalArgumentException("Selected subcategory does not belong to the chosen service.");
        }

        long count = enquiryRepository.count();
        String refCode = String.format("ASH-%d-%04d", Year.now().getValue(), count + 1);

        EnquiryEntity entity = new EnquiryEntity();
        entity.setReferenceCode(refCode);
        entity.setCustomerName(request.getCustomerName().trim());
        entity.setMobileNumber(normalizeIndianMobile(request.getMobileNumber()));
        entity.setEmail(request.getEmail() != null ? request.getEmail().trim() : null);
        entity.setService(service);
        entity.setSubcategoryName(request.getSubcategoryName().trim());
        entity.setEventDate(request.getEventDate());
        entity.setEventLocation(request.getEventLocation().trim());
        entity.setEventType(request.getEventType().trim());
        entity.setDescription(request.getDescription() != null ? request.getDescription().trim() : "");
        // Enquiries must never be auto-confirmed on submission.
        entity.setStatus(BookingStatus.PENDING);

        return enquiryRepository.save(entity);
    }

    public List<EnquiryEntity> listEnquiries(BookingStatus status) {
        if (status != null) {
            return enquiryRepository.findByStatusOrderByCreatedAtDesc(status);
        }
        return enquiryRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public EnquiryEntity updateStatus(Long id, EnquiryStatusUpdateRequest request) {
        EnquiryEntity entity = enquiryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Enquiry not found: " + id));
        entity.setStatus(request.getStatus());
        if (request.getAdminNotes() != null) {
            entity.setAdminNotes(request.getAdminNotes().trim());
        }
        if (request.getInternalQuoteNote() != null) {
            entity.setInternalQuoteNote(request.getInternalQuoteNote().trim());
        }
        return enquiryRepository.save(entity);
    }

    private String normalizeIndianMobile(String raw) {
        String digits = raw.replaceAll("\\D", "");
        if (digits.length() == 12 && digits.startsWith("91")) {
            return digits.substring(2);
        }
        if (digits.length() == 11 && digits.startsWith("0")) {
            return digits.substring(1);
        }
        return digits;
    }
}
