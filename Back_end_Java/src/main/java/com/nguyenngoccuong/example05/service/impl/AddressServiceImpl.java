package com.nguyenngoccuong.example05.service.impl;

import java.util.List;
import java.util.stream.Collectors;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.nguyenngoccuong.example05.entity.Address;
import com.nguyenngoccuong.example05.entity.User;
import com.nguyenngoccuong.example05.exceptions.APIException;
import com.nguyenngoccuong.example05.exceptions.ResourceNotFoundException;
import com.nguyenngoccuong.example05.payloads.AddressDTO;
import com.nguyenngoccuong.example05.repository.AddressRepo;
import com.nguyenngoccuong.example05.repository.UserRepo;
import com.nguyenngoccuong.example05.service.AddressService;
import jakarta.transaction.Transactional;

@Transactional
@Service
public class AddressServiceImpl implements AddressService {
    @Autowired
    private AddressRepo addressRepo;
    @Autowired
    private UserRepo userRepo;
    @Autowired
    private ModelMapper modelMapper;

    @Override
    public AddressDTO createAddress(AddressDTO addressDTO) {
        String country = addressDTO.getCountry();
        String state = addressDTO.getState();
        String city = addressDTO.getCity();
        String pincode = addressDTO.getPincode();
        String street = addressDTO.getStreet();
        String buildingName = addressDTO.getBuildingName();
        Address addressFromDB = addressRepo.findByCountryAndStateAndCityAndPincodeAndStreetAndBuildingName(country,
                state, city, pincode, street, buildingName);
        if (addressFromDB != null) {
            throw new APIException("Address already exists with addressId:" + addressFromDB.getAddressId());
        }

        Address address = modelMapper.map(addressDTO, Address.class);
        Address savedAddress = addressRepo.save(address);
        return modelMapper.map(savedAddress, AddressDTO.class);
    }

    @Override
    public List<AddressDTO> getAddresses() {
        List<Address> addresses = addressRepo.findAll();
        List<AddressDTO> addressDTOs = addresses.stream().map(address -> modelMapper.map(address, AddressDTO.class))
                .collect(Collectors.toList());
        return addressDTOs;
    }

    @Override
    public AddressDTO getAddress(Long addressId) {
        Address address = addressRepo.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "addressId", addressId));
        return modelMapper.map(address, AddressDTO.class);
    }

    @Override
    public AddressDTO updateAddress(AddressDTO addressDTO, Long addressId) {

        Address existing = addressRepo.findByCountryAndStateAndCityAndPincodeAndStreetAndBuildingName(
                addressDTO.getCountry(),
                addressDTO.getState(),
                addressDTO.getCity(),
                addressDTO.getPincode(),
                addressDTO.getStreet(),
                addressDTO.getBuildingName());

        if (existing != null && !java.util.Objects.equals(existing.getAddressId(), addressId)) {

            List<User> users = userRepo.findByAddress(addressId);

            users.forEach(user -> {
                List<Address> addresses = new java.util.ArrayList<>(user.getAddresses());
                addresses.removeIf(a -> java.util.Objects.equals(a.getAddressId(), addressId));
                addresses.add(existing);
                user.setAddresses(addresses);
                userRepo.save(user);
            });

            addressRepo.deleteById(addressId);

            return modelMapper.map(existing, AddressDTO.class);
        }

        Address address = addressRepo.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "addressId", addressId));

        address.setCountry(addressDTO.getCountry());
        address.setState(addressDTO.getState());
        address.setCity(addressDTO.getCity());
        address.setPincode(addressDTO.getPincode());
        address.setStreet(addressDTO.getStreet());
        address.setBuildingName(addressDTO.getBuildingName());

        Address updated = addressRepo.save(address);

        return modelMapper.map(updated, AddressDTO.class);
    }

    @Override
    public String deleteAddress(Long addressId) {
        Address addressFromDB = addressRepo.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "addressId", addressId));

        List<User> users = userRepo.findByAddress(addressId);

        users.forEach(user -> {
            List<Address> addresses = new java.util.ArrayList<>(user.getAddresses());
            addresses.removeIf(a -> java.util.Objects.equals(a.getAddressId(), addressId));
            user.setAddresses(addresses);
            userRepo.save(user);
        });

        addressRepo.deleteById(addressId);
        return "Address deleted successfully with addressId: " + addressId;
    }

}
