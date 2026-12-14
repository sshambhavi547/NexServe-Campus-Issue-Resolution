package com.nexserve.user;

public enum Role {
    STUDENT, STAFF, DEPARTMENT, ADMIN, HEAD;

    public boolean isResolver() {
        return this == STAFF || this == DEPARTMENT || this == HEAD || this == ADMIN;
    }
    public boolean isGlobal() {
        return this == ADMIN;
    }
}
