package com.nguyenngoccuong.example05.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.nguyenngoccuong.example05.config.AppConstants;
import com.nguyenngoccuong.example05.entity.Address;
import com.nguyenngoccuong.example05.entity.Cart;
import com.nguyenngoccuong.example05.entity.Role;
import com.nguyenngoccuong.example05.entity.User;
import com.nguyenngoccuong.example05.exceptions.APIException;
import com.nguyenngoccuong.example05.exceptions.ResourceNotFoundException;
import com.nguyenngoccuong.example05.payloads.AddressDTO;
import com.nguyenngoccuong.example05.payloads.UserDTO;
import com.nguyenngoccuong.example05.payloads.UserResponse;
import com.nguyenngoccuong.example05.repository.AddressRepo;
import com.nguyenngoccuong.example05.repository.RoleRepo;
import com.nguyenngoccuong.example05.repository.UserRepo;
import com.nguyenngoccuong.example05.service.UserService;

import jakarta.transaction.Transactional;

@Transactional
@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private RoleRepo roleRepo;

    @Autowired
    private AddressRepo addressRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ModelMapper modelMapper;

    @Override
    public UserDTO registerUser(UserDTO userDTO) {
        try {
            // Kiểm tra email đã tồn tại chưa
            if (userRepo.findByEmail(userDTO.getEmail()).isPresent()) {
                throw new APIException("User already exists with emailId: " + userDTO.getEmail());
            }

            User user = modelMapper.map(userDTO, User.class);
            user.setPassword(passwordEncoder.encode(userDTO.getPassword()));

            // Tạo Cart cho user
            Cart cart = new Cart();
            cart.setUser(user);
            user.setCart(cart);

            // Xử lý Roles
            user.getRoles().clear();
            if (userDTO.getRoles() == null || userDTO.getRoles().isEmpty()) {
                Role userRole = roleRepo.findById(AppConstants.USER_ID)
                        .orElseThrow(() -> new APIException("USER role not found"));
                user.getRoles().add(userRole);
            } else {
                userDTO.getRoles().forEach(r -> {
                    Role role = roleRepo.findById(r.getRoleId())
                            .orElseThrow(() -> new APIException("Role not found with id: " + r.getRoleId()));
                    user.getRoles().add(role);
                });
            }

            // Xử lý Address
            if (userDTO.getAddress() != null) {
                AddressDTO a = userDTO.getAddress();
                Address address = addressRepo
                        .findByCountryAndStateAndCityAndPincodeAndStreetAndBuildingName(
                                a.getCountry(), a.getState(), a.getCity(),
                                a.getPincode(), a.getStreet(), a.getBuildingName());

                if (address == null) {
                    address = addressRepo.save(
                            new Address(a.getCountry(), a.getState(), a.getCity(),
                                    a.getPincode(), a.getStreet(), a.getBuildingName()));
                }
                user.setAddresses(List.of(address));
            }

            // Lưu user (cart sẽ được lưu tự động qua cascade)
            User savedUser = userRepo.save(user);

            UserDTO result = modelMapper.map(savedUser, UserDTO.class);

            if (!savedUser.getAddresses().isEmpty()) {
                result.setAddress(modelMapper.map(savedUser.getAddresses().get(0), AddressDTO.class));
            }

            return result;

        } catch (DataIntegrityViolationException e) {
            throw new APIException("User already exists with emailId: " + userDTO.getEmail());
        }
    }

    @Override
    public UserDTO getUserByEmail(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        // Sử dụng helper method để đảm bảo consistency
        return convertToUserDTO(user);
    }

    @Override
    public UserDTO getUserById(Long userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));

        return convertToUserDTO(user);
    }

    // Phương thức helper để convert User -> UserDTO
    private UserDTO convertToUserDTO(User user) {
        UserDTO userDTO = modelMapper.map(user, UserDTO.class);

        // Xử lý address - lấy địa chỉ đầu tiên
        if (user.getAddresses() != null && !user.getAddresses().isEmpty()) {
            userDTO.setAddress(modelMapper.map(user.getAddresses().get(0), AddressDTO.class));
        }

        // Xử lý cartId
        if (user.getCart() != null) {
            userDTO.setCartId(user.getCart().getCartId());
        }

        return userDTO;
    }

    @Override
    public UserResponse getAllUsers(Integer pageNumber, Integer pageSize, String sortBy, String sortOrder) {
        Sort sortByAndOrder = sortOrder.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageDetails = PageRequest.of(pageNumber, pageSize, sortByAndOrder);
        Page<User> pageUsers = userRepo.findAll(pageDetails);

        List<User> users = pageUsers.getContent();
        if (users.isEmpty()) {
            throw new APIException("No User exists !!!");
        }

        List<UserDTO> userDTOs = users.stream()
                .map(this::convertToUserDTO)
                .collect(Collectors.toList());

        UserResponse userResponse = new UserResponse();
        userResponse.setContent(userDTOs);
        userResponse.setPageNumber(pageUsers.getNumber());
        userResponse.setPageSize(pageUsers.getSize());
        userResponse.setTotalElements(pageUsers.getTotalElements());
        userResponse.setTotalPages(pageUsers.getTotalPages());
        userResponse.setLastPage(pageUsers.isLast());

        return userResponse;
    }

    @Override
    public UserDTO updateCurrentUser(String email, UserDTO userDTO) {
        System.out.println("updateCurrentUser called - Email: " + email);
        System.out.println("UserDTO: " + userDTO);

        // Lấy user từ email
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        System.out.println("Found user: " + user.getUserId() + " - " + user.getEmail());

        // Chỉ cập nhật các trường được phép
        if (userDTO.getFirstName() != null) {
            user.setFirstName(userDTO.getFirstName());
        }

        if (userDTO.getLastName() != null) {
            user.setLastName(userDTO.getLastName());
        }

        if (userDTO.getMobileNumber() != null) {
            user.setMobileNumber(userDTO.getMobileNumber());
        }

        // KHÔNG cập nhật email từ userDTO
        // KHÔNG cập nhật password trừ khi có yêu cầu riêng

        // Cập nhật address nếu có
        if (userDTO.getAddress() != null) {
            System.out.println("Updating address: " + userDTO.getAddress());

            AddressDTO a = userDTO.getAddress();
            Address address = addressRepo.findByCountryAndStateAndCityAndPincodeAndStreetAndBuildingName(
                    a.getCountry(), a.getState(), a.getCity(),
                    a.getPincode(), a.getStreet(), a.getBuildingName());

            if (address == null) {
                address = new Address(
                        a.getCountry(),
                        a.getState(),
                        a.getCity(),
                        a.getPincode(),
                        a.getStreet(),
                        a.getBuildingName());
                address = addressRepo.save(address);
                System.out.println("Created new address: " + address.getAddressId());
            } else {
                System.out.println("Found existing address: " + address.getAddressId());
            }

            // Xóa addresses cũ và thêm address mới
            user.getAddresses().clear();
            user.getAddresses().add(address);
        }

        // KHÔNG cập nhật roles cho user tự update

        try {
            User savedUser = userRepo.save(user);
            System.out.println("User saved successfully: " + savedUser.getUserId());

            return convertToUserDTO(savedUser);
        } catch (Exception e) {
            e.printStackTrace();
            throw new APIException("Failed to update user: " + e.getMessage());
        }
    }

    @Override
    public UserDTO updateUser(Long userId, UserDTO userDTO) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));

        // Cập nhật thông tin cơ bản
        user.setFirstName(userDTO.getFirstName());
        user.setLastName(userDTO.getLastName());
        user.setMobileNumber(userDTO.getMobileNumber());
        user.setEmail(userDTO.getEmail()); // Admin có thể update email

        // Cập nhật password nếu có
        if (userDTO.getPassword() != null && !userDTO.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
        }

        // Cập nhật address nếu có
        if (userDTO.getAddress() != null) {
            AddressDTO a = userDTO.getAddress();
            Address address = addressRepo.findByCountryAndStateAndCityAndPincodeAndStreetAndBuildingName(
                    a.getCountry(), a.getState(), a.getCity(),
                    a.getPincode(), a.getStreet(), a.getBuildingName());

            if (address == null) {
                address = new Address(a.getCountry(), a.getState(), a.getCity(),
                        a.getPincode(), a.getStreet(), a.getBuildingName());
                address = addressRepo.save(address);
            }

            user.getAddresses().clear();
            user.getAddresses().add(address);
        }

        // Admin có thể update roles
        if (userDTO.getRoles() != null && !userDTO.getRoles().isEmpty()) {
            user.getRoles().clear();
            userDTO.getRoles().forEach(r -> {
                Role role = roleRepo.findById(r.getRoleId())
                        .orElseThrow(() -> new APIException("Role not found with id: " + r.getRoleId()));
                user.getRoles().add(role);
            });
        }

        User savedUser = userRepo.save(user);
        return convertToUserDTO(savedUser);
    }

    @Override
    public String deleteUser(Long userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "userId", userId));

        userRepo.delete(user);
        return "User with userId " + userId + " deleted successfully!!!";
    }

}