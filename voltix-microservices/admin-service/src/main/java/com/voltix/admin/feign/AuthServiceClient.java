package com.voltix.admin.feign;

import com.voltix.admin.dto.internal.CreateUserRequest;
import com.voltix.admin.dto.internal.UserResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "auth-service")
public interface AuthServiceClient {

    @GetMapping("/internal/users/{username}")
    UserResponse getUserByUsername(@PathVariable("username") String username);

    @PostMapping("/internal/users")
    UserResponse createUser(@RequestBody CreateUserRequest request);

    @GetMapping("/internal/users/exists/{username}")
    boolean userExists(@PathVariable("username") String username);
}
