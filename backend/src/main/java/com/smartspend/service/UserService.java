package com.smartspend.service;

import com.smartspend.dto.request.ChangePasswordRequest;
import com.smartspend.dto.request.ProfileUpdateRequest;
import com.smartspend.dto.response.MessageResponse;
import com.smartspend.dto.response.UserResponse;
import com.smartspend.entity.User;
import com.smartspend.exception.BadRequestException;
import com.smartspend.exception.ResourceNotFoundException;
import com.smartspend.repository.UserRepository;
import com.smartspend.security.SecurityUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;
    private final PasswordEncoder passwordEncoder;

    public UserService(
        UserRepository userRepository,
        SecurityUtils securityUtils,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.securityUtils = securityUtils;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public User getCurrentUser() {
        return findEntityByEmail(securityUtils.getCurrentUserEmail());
    }

    @Transactional(readOnly = true)
    public User findEntityByEmail(String email) {
        return userRepository.findByEmail(email.toLowerCase())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile() {
        return UserResponse.from(getCurrentUser());
    }

    @Transactional(readOnly = true)
    public UserResponse getProfileByEmail(String email) {
        return UserResponse.from(findEntityByEmail(email));
    }

    @Transactional
    public UserResponse updateProfile(ProfileUpdateRequest request) {
        User user = getCurrentUser();
        user.setFullName(request.fullName().trim());
        if (request.currency() != null) {
            user.setCurrency(request.currency());
        }
        if (request.themePreference() != null) {
            user.setThemePreference(request.themePreference());
        }
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public MessageResponse changePassword(ChangePasswordRequest request) {
        User user = getCurrentUser();
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        return new MessageResponse("Password changed successfully");
    }
}
