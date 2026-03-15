package com.nguyenngoccuong.example05.payloads;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressDTO {
    private Long addressId;
    
    @NotBlank(message = "Street cannot be blank")
    @Size(min = 2, max = 100, message = "Street must be between 2 and 100 characters")
    private String street;
    
    @NotBlank(message = "Building name cannot be blank")
    @Size(min = 2, max = 100, message = "Building name must be between 2 and 100 characters")
    private String buildingName;
    
    @NotBlank(message = "City cannot be blank")
    @Size(min = 2, max = 50, message = "City must be between 2 and 50 characters")
    private String city;
    
    @NotBlank(message = "State cannot be blank")
    @Size(min = 2, max = 50, message = "State must be between 2 and 50 characters")
    private String state;
    
    @NotBlank(message = "Country cannot be blank")
    @Size(min = 2, max = 50, message = "Country must be between 2 and 50 characters")
    private String country;
    
    @NotBlank(message = "Pincode cannot be blank")
    @Size(min = 3, max = 20, message = "Pincode must be between 3 and 20 characters")
    private String pincode;
}






// package com.nguyenngoccuong.example05.payloads;

// import lombok.AllArgsConstructor;
// import lombok.Data;
// import lombok.NoArgsConstructor;

// @Data
// @NoArgsConstructor
// @AllArgsConstructor
// public class AddressDTO {
//     private Long addressId;
//     private String street;
//     private String buildingName;
//     private String city;
//     private String state;
//     private String country;
//     private String pincode;
// }
