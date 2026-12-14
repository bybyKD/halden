package com.halden.crm.auth;

import com.halden.crm.user.UserDto;

public record AuthResponse(String token, UserDto user) {
}
