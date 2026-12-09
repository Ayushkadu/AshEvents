package com.ashevents.repository;

import com.ashevents.model.BookingStatus;
import com.ashevents.model.EnquiryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnquiryRepository extends JpaRepository<EnquiryEntity, Long> {
    List<EnquiryEntity> findAllByOrderByCreatedAtDesc();
    List<EnquiryEntity> findByStatusOrderByCreatedAtDesc(BookingStatus status);
}
