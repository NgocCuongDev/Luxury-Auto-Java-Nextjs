package com.nguyenngoccuong.example05.entity;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    @Size(min = 2, max = 50, message = "First Name must be between 2 and 50 characters long")
    @Pattern(regexp = "^[\\p{L}\\s.'-]+$", message = "First Name contains invalid characters")
    private String firstName;

    @Size(min = 2, max = 50, message = "Last Name must be between 2 and 50 characters long")
    @Pattern(regexp = "^[\\p{L}\\s.'-]+$", message = "Last Name contains invalid characters")
    private String lastName;

    @Size(min = 10, max = 15, message = "Mobile Number must be between 10 and 15 digits")
    @Pattern(regexp = "^\\d{10,15}$", message = "Mobile Number must contain only numbers")
    private String mobileNumber;

    @Email(message = "Email should be valid")
    @Column(unique = true, nullable = false)
    private String email;

    private String password;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "user_role", 
               joinColumns = @JoinColumn(name = "user_id"), 
               inverseJoinColumns = @JoinColumn(name = "role_id"))
    private Set<Role> roles = new HashSet<>();

    @ManyToMany(cascade = { CascadeType.PERSIST, CascadeType.MERGE })
    @JoinTable(name = "user_address", 
               joinColumns = @JoinColumn(name = "user_id"), 
               inverseJoinColumns = @JoinColumn(name = "address_id"))
    private List<Address> addresses = new ArrayList<>();
    
    @OneToOne(mappedBy = "user", cascade = { CascadeType.PERSIST, CascadeType.MERGE }, orphanRemoval = true)
    private Cart cart;
}









// package com.nguyenngoccuong.example05.entity;

// import java.util.ArrayList;
// import java.util.HashSet;
// import java.util.List;
// import java.util.Set;

// import jakarta.persistence.*;
// import jakarta.validation.constraints.Email;
// import jakarta.validation.constraints.Pattern;
// import jakarta.validation.constraints.Size;
// import lombok.AllArgsConstructor;
// import lombok.Data;
// import lombok.NoArgsConstructor;

// @Entity
// @Table(name = "users")
// @Data
// @NoArgsConstructor
// @AllArgsConstructor
// public class User {

//     @Id
//     @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long userId;

//     @Size(min = 5, max = 20, message = "First Name must be between 5 and 20 characters long")
//     @Pattern(regexp = "^[a-zA-Z]*$", message = "First Name must not contain numbers or special characters")
//     private String firstName;

//     @Size(min = 5, max = 20, message = "Last Name must be between 5 and 20 characters long")
//     @Pattern(regexp = "^[a-zA-Z]*$", message = "Last Name must not contain numbers or special characters")
//     private String lastName;

//     @Size(min = 10, max = 10, message = "Mobile Number must be exactly 10 digits long")
//     @Pattern(regexp = "^\\d{10}$", message = "Mobile Number must contain only numbers")
//     private String mobileNumber;

//     @Email
//     @Column(unique = true, nullable = false)
//     private String email;

//     private String password;

//     // ❗ KHÔNG cascade với Role
//     @ManyToMany(fetch = FetchType.EAGER)
//     @JoinTable(name = "user_role", joinColumns = @JoinColumn(name = "user_id"), inverseJoinColumns = @JoinColumn(name = "role_id"))
//     private Set<Role> roles = new HashSet<>();

//     // ✅ Có thể cascade Address
//     @ManyToMany(cascade = { CascadeType.PERSIST, CascadeType.MERGE })
//     @JoinTable(name = "user_address", joinColumns = @JoinColumn(name = "user_id"), inverseJoinColumns = @JoinColumn(name = "address_id"))
//     private List<Address> addresses = new ArrayList<>();
//     @OneToOne(mappedBy = "user", cascade = { CascadeType.PERSIST, CascadeType.MERGE }, orphanRemoval = true)
//     private Cart cart;

// }
