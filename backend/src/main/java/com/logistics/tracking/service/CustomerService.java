package com.logistics.tracking.service;

import com.logistics.tracking.exception.BusinessRuleException;
import com.logistics.tracking.exception.ResourceNotFoundException;
import com.logistics.tracking.model.Customer;
import com.logistics.tracking.repository.CustomerRepository;
import com.logistics.tracking.repository.ShipmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final ShipmentRepository shipmentRepository;

    @Autowired
    public CustomerService(CustomerRepository customerRepository, ShipmentRepository shipmentRepository) {
        this.customerRepository = customerRepository;
        this.shipmentRepository = shipmentRepository;
    }

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }

    public Customer createCustomer(Customer customer) {
        if (customerRepository.existsByCustomerCode(customer.getCustomerCode())) {
            throw new BusinessRuleException("Customer code already exists: " + customer.getCustomerCode());
        }
        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new BusinessRuleException("Customer email already registered: " + customer.getEmail());
        }
        return customerRepository.save(customer);
    }

    public Customer updateCustomer(Long id, Customer updated) {
        Customer existing = getCustomerById(id);
        if (!existing.getCustomerCode().equals(updated.getCustomerCode()) &&
                customerRepository.existsByCustomerCode(updated.getCustomerCode())) {
            throw new BusinessRuleException("Customer code already taken: " + updated.getCustomerCode());
        }
        existing.setCustomerCode(updated.getCustomerCode());
        existing.setName(updated.getName());
        existing.setPhone(updated.getPhone());
        existing.setEmail(updated.getEmail());
        existing.setCustomerType(updated.getCustomerType());
        return customerRepository.save(existing);
    }

    public void deleteCustomer(Long id) {
        Customer customer = getCustomerById(id);
        long activeShipments = shipmentRepository.findByCustomerCustomerId(id).size();
        if (activeShipments > 0) {
            throw new BusinessRuleException("Cannot delete customer. " + activeShipments + " linked shipments exist.");
        }
        customerRepository.delete(customer);
    }
}
