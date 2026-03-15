package com.nguyenngoccuong.example05.payloads;

import java.util.HashSet;
import java.util.Set;

import com.nguyenngoccuong.example05.entity.Role;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private Long userId;

    @NotBlank(message = "First name is required")
    @Size(min = 2, max = 50, message = "First name must be between 2 and 50 characters")
    @Pattern(regexp = "^[\\p{L}\\s.'-]+$", message = "First name contains invalid characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(min = 2, max = 50, message = "Last name must be between 2 and 50 characters")
    @Pattern(regexp = "^[\\p{L}\\s.'-]+$", message = "Last name contains invalid characters")
    private String lastName;

    @NotBlank(message = "Mobile number is required")
    @Size(min = 10, max = 15, message = "Mobile number must be between 10 and 15 digits")
    @Pattern(regexp = "^\\d{10,15}$", message = "Mobile number must contain only numbers")
    private String mobileNumber;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    private Set<Role> roles = new HashSet<>();

    @Valid
    private AddressDTO address;

    private Long cartId;
}

// package com.nguyenngoccuong.example05.payloads;

// import java.util.HashSet;
// import java.util.Set;
// import com.nguyenngoccuong.example05.entity.Role;
// import lombok.AllArgsConstructor;
// import lombok.Data;
// import lombok.NoArgsConstructor;

// @Data
// @NoArgsConstructor
// @AllArgsConstructor
// public class UserDTO {
// private Long userId;
// private String firstName;
// private String lastName;
// private String mobileNumber;
// private String email;
// private String password;
// private Set<Role> roles = new HashSet<>();
// private AddressDTO address;
// // private CartDTO cart;
// }
