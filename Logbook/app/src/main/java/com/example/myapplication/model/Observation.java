package com.example.myapplication.model;

public class Observation {
    private long id;
    private long hikeId; // Foreign key liên kết với bảng hikes
    private String observation; // Bắt buộc
    private String time; // Bắt buộc (String format: HH:MM, mặc định là thời gian hiện tại)
    private String comments; // Tùy chọn

    // Constructors
    public Observation() {}

    public Observation(long id, long hikeId, String observation, String time, String comments) {
        this.id = id;
        this.hikeId = hikeId;
        this.observation = observation;
        this.time = time;
        this.comments = comments;
    }

    // Getters and Setters
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public long getHikeId() {
        return hikeId;
    }

    public void setHikeId(long hikeId) {
        this.hikeId = hikeId;
    }

    public String getObservation() {
        return observation;
    }

    public void setObservation(String observation) {
        this.observation = observation;
    }

    public String getTime() {
        return time;
    }

    public void setTime(String time) {
        this.time = time;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }
}