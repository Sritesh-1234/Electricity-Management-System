package com.voltix.customer.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@FeignClient(name = "auth-service")
public interface AuthServiceClient {

    @PostMapping("/internal/users")
    Map<String, Object> createUser(@RequestBody Map<String, Object> request);

    @GetMapping("/internal/users/exists/{username}")
    Boolean userExists(@PathVariable("username") String username);

    @GetMapping("/internal/users/{username}")
    Map<String, Object> getUserByUsername(@PathVariable("username") String username);
}
