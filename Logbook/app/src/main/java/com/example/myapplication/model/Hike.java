package com.example.myapplication.model;

public class Hike {
    private long id;
    private long userId;
    private String name;
    private String location;
    private String date;
    private String parking;
    private double length;
    private String difficulty;
    private String description;
    private String weather;
    private int elevation;
    private String trailType;
    private int groupSize;

    public Hike() {}

    public Hike(long id, long userId, String name, String location, String date, String parking,
                double length, String difficulty, String description, String weather,
                int elevation, String trailType, int groupSize) {
        this.id = id;
        this.userId = userId;
        this.name = name;
        this.location = location;
        this.date = date;
        this.parking = parking;
        this.length = length;
        this.difficulty = difficulty;
        this.description = description;
        this.weather = weather;
        this.elevation = elevation;
        this.trailType = trailType;
        this.groupSize = groupSize;
    }

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }
    public long getUserId() { return userId; }
    public void setUserId(long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getParking() { return parking; }
    public void setParking(String parking) { this.parking = parking; }
    public double getLength() { return length; }
    public void setLength(double length) { this.length = length; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getWeather() { return weather; }
    public void setWeather(String weather) { this.weather = weather; }
    public int getElevation() { return elevation; }
    public void setElevation(int elevation) { this.elevation = elevation; }
    public String getTrailType() { return trailType; }
    public void setTrailType(String trailType) { this.trailType = trailType; }
    public int getGroupSize() { return groupSize; }
    public void setGroupSize(int groupSize) { this.groupSize = groupSize; }
}