package com.ashevents.dto;

import com.ashevents.model.BookingStatus;
import jakarta.validation.constraints.NotNull;

public class EnquiryStatusUpdateRequest {
    @NotNull(message = "Booking status is required")
    private BookingStatus status;

    private String adminNotes;
    private String internalQuoteNote;

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }
    public String getAdminNotes() { return adminNotes; }
    public void setAdminNotes(String adminNotes) { this.adminNotes = adminNotes; }
    public String getInternalQuoteNote() { return internalQuoteNote; }
    public void setInternalQuoteNote(String internalQuoteNote) { this.internalQuoteNote = internalQuoteNote; }
}
