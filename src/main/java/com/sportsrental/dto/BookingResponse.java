package com.sportsrental.dto;

import com.sportsrental.model.Rental;

public class BookingResponse {

    private boolean success;
    private String message;
    private Rental rental;

    public BookingResponse() {}

    public BookingResponse(boolean success, String message, Rental rental) {
        this.success = success;
        this.message = message;
        this.rental = rental;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public Rental getRental() { return rental; }
    public void setRental(Rental rental) { this.rental = rental; }
}
