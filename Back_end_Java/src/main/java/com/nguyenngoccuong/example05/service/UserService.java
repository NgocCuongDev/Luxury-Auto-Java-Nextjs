package com.nguyenngoccuong.example05.service;

import com.nguyenngoccuong.example05.payloads.UserDTO;
import com.nguyenngoccuong.example05.payloads.UserResponse;

public interface UserService {
    UserDTO registerUser(UserDTO userDTO);
    UserResponse getAllUsers(Integer pageNumber, Integer pageSize, String sortBy, String sortOrder);
    UserDTO getUserById(Long userId);
    UserDTO updateUser(Long userId, UserDTO userDTO); // ✅ Đã có
    String deleteUser(Long userId);
    UserDTO getUserByEmail(String email);
    UserDTO updateCurrentUser(String email, UserDTO userDTO); // ✅ Thêm mới
}