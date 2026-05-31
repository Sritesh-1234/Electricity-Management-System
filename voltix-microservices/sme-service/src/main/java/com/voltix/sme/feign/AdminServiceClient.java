package com.voltix.sme.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;

@FeignClient(name = "admin-service")
public interface AdminServiceClient {

    @GetMapping("/internal/complaints")
    List<Map<String, Object>> getComplaints(@RequestParam(required = false) String complaintId,
                                            @RequestParam(required = false) String status,
                                            @RequestParam(required = false) String consumerNumber,
                                            @RequestParam(required = false) Long customerId);

    @PatchMapping("/internal/complaints/{complaintId}/status")
    Map<String, Object> updateComplaintStatus(@PathVariable("complaintId") String complaintId,
                                              @RequestBody Map<String, Object> request);
}
