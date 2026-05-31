import os
import shutil

src_dir = r"C:\Users\adc12\OneDrive\Desktop\backend\backend\src\main\java\com\voltix\voltix_backend"
dest_base = r"C:\Users\adc12\.gemini\antigravity\scratch\voltix-microservices\auth-service\src\main\java\com\voltix\auth"

def copy_and_rename_package(src_rel_path, dest_rel_path=None):
    if dest_rel_path is None:
        dest_rel_path = src_rel_path
    
    src_file = os.path.join(src_dir, src_rel_path)
    dest_file = os.path.join(dest_base, dest_rel_path)
    
    os.makedirs(os.path.dirname(dest_file), exist_ok=True)
    
    if not os.path.exists(src_file):
        print(f"File not found: {src_file}")
        return
        
    with open(src_file, 'r', encoding='utf-8') as f:
        content = f.read()
        
    # Replace package and imports
    content = content.replace("package com.voltix.voltix_backend", "package com.voltix.auth")
    content = content.replace("import com.voltix.voltix_backend", "import com.voltix.auth")
    
    with open(dest_file, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Copied {src_rel_path} to {dest_rel_path}")

# Auth files to copy
files_to_copy = [
    # DTOs
    r"dto\ApiResponse.java",
    r"dto\auth\ChangePasswordRequest.java",
    r"dto\auth\CustomerSelfRegistrationRequest.java",
    r"dto\auth\CustomerSelfRegistrationResponse.java",
    r"dto\auth\ForgotPasswordRequest.java",
    r"dto\auth\ForgotPasswordResponse.java",
    r"dto\auth\LoginRequest.java",
    r"dto\auth\LoginResponse.java",
    r"dto\auth\RegisterRequest.java",
    r"dto\auth\RegisterResponse.java",
    r"dto\auth\ResetPasswordRequest.java",
    r"dto\auth\VerifyOtpRequest.java",
    r"dto\auth\VerifyOtpResponse.java",
    
    # Exceptions
    r"exception\BadRequestException.java",
    r"exception\DuplicateResourceException.java",
    r"exception\GlobalExceptionHandler.java",
    r"exception\ResourceNotFoundException.java",
    
    # Security
    r"security\CustomUserDetailsService.java",
    r"security\Jwtutil.java",
    
    # Utils
    r"util\PasswordUtil.java",
    r"util\ValidationUtil.java",
    
    # Services
    r"service\EmailService.java",
    r"service\AuthService.java",
    
    # Controllers
    r"controller\AuthController.java"
]

for f in files_to_copy:
    copy_and_rename_package(f)

# Also create feign clients and new security config
os.makedirs(os.path.join(dest_base, "feign"), exist_ok=True)
feign_client = """package com.voltix.auth.feign;

import com.voltix.auth.dto.auth.CustomerInfoResponse;
import com.voltix.auth.dto.auth.CreateCustomerRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "admin-service")
public interface AdminServiceClient {
    @PostMapping("/internal/customers")
    CustomerInfoResponse createCustomer(@RequestBody CreateCustomerRequest request);
    
    @GetMapping("/internal/customers/by-user/{username}")
    CustomerInfoResponse getCustomerByUsername(@PathVariable("username") String username);
    
    @GetMapping("/internal/customers/by-email/{email}")
    CustomerInfoResponse getCustomerByEmail(@PathVariable("email") String email);
    
    @GetMapping("/internal/customers/exists-email")
    boolean existsByEmail(@RequestParam("email") String email);
}
"""
with open(os.path.join(dest_base, "feign", "AdminServiceClient.java"), 'w', encoding='utf-8') as f:
    f.write(feign_client)

os.makedirs(os.path.join(dest_base, "dto", "auth"), exist_ok=True)
customer_info_response = """package com.voltix.auth.dto.auth;

public class CustomerInfoResponse {
    private Long customerId;
    private String username;
    private String fullName;
    private String email;
    
    // Getters and setters
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
"""
with open(os.path.join(dest_base, "dto", "auth", "CustomerInfoResponse.java"), 'w', encoding='utf-8') as f:
    f.write(customer_info_response)

create_customer_request = """package com.voltix.auth.dto.auth;

public class CreateCustomerRequest {
    private String fullName;
    private String address;
    private String email;
    private String mobileNumber;
    private String customerType;
    private String electricalSection;
    private String consumerNumber;
    private String connectionType;
    private Long userId;
    private String username;

    // Getters and setters
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
    public String getCustomerType() { return customerType; }
    public void setCustomerType(String customerType) { this.customerType = customerType; }
    public String getElectricalSection() { return electricalSection; }
    public void setElectricalSection(String electricalSection) { this.electricalSection = electricalSection; }
    public String getConsumerNumber() { return consumerNumber; }
    public void setConsumerNumber(String consumerNumber) { this.consumerNumber = consumerNumber; }
    public String getConnectionType() { return connectionType; }
    public void setConnectionType(String connectionType) { this.connectionType = connectionType; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
}
"""
with open(os.path.join(dest_base, "dto", "auth", "CreateCustomerRequest.java"), 'w', encoding='utf-8') as f:
    f.write(create_customer_request)

print("Auth scaffolding finished.")
