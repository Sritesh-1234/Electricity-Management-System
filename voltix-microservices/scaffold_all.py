import os

src_dir = r"C:\Users\adc12\OneDrive\Desktop\backend\backend\src\main\java\com\voltix\voltix_backend"
base_dest = r"C:\Users\adc12\.gemini\antigravity\scratch\voltix-microservices"

services = {
    "admin-service": {
        "package": "com.voltix.admin",
        "port": "8082",
        "db": "./data/admin-db",
        "files": [
            r"controller\AdminBillController.java",
            r"controller\AdminConsumerController.java",
            r"controller\AdminCustomerController.java",
            r"controller\AdminComplaintController.java",
            r"controller\AdminDashboardController.java",
            r"service\AdminBillService.java",
            r"service\AdminCustomerService.java",
            r"service\AdminComplaintService.java",
            r"service\AdminDashboardService.java",
            r"service\PdfGeneratorService.java",
            r"service\EmailService.java",
            r"entity\Customer.java",
            r"entity\Consumer.java",
            r"entity\Bill.java",
            r"entity\Payment.java",
            r"entity\PaymentBill.java",
            r"entity\Complaint.java",
            r"entity\CustomerType.java",
            r"entity\ConnectionType.java",
            r"entity\ConnectionStatus.java",
            r"entity\PaymentStatus.java",
            r"entity\PaymentMethod.java",
            r"entity\PaymentStatusType.java",
            r"entity\ComplaintStatus.java",
            r"entity\ComplaintPriority.java",
            r"entity\PreferredContactMethod.java",
            r"repository\CustomerRepository.java",
            r"repository\ConsumerRepository.java",
            r"repository\BillRepository.java",
            r"repository\PaymentRepository.java",
            r"repository\PaymentBillRepository.java",
            r"repository\ComplaintRepository.java",
            r"dto\ApiResponse.java",
            r"util\ConsumerNumberUtil.java",
            r"util\PasswordUtil.java",
            r"util\ValidationUtil.java",
            r"exception\BadRequestException.java",
            r"exception\ResourceNotFoundException.java",
            r"exception\DuplicateResourceException.java",
            r"exception\GlobalExceptionHandler.java",
            r"security\CustomUserDetailsService.java",
            r"security\Jwtutil.java"
        ],
        "dto_dirs": [r"dto\admin"]
    },
    "customer-service": {
        "package": "com.voltix.customer",
        "port": "8083",
        "db": "./data/customer-db",
        "files": [
            r"controller\CustomerBillController.java",
            r"controller\CustomerComplaintController.java",
            r"controller\CustomerDashboardController.java",
            r"controller\CustomerProfileController.java",
            r"controller\CustomerSelfRegistrationController.java",
            r"service\CustomerBillService.java",
            r"service\CustomerComplaintService.java",
            r"service\CustomerDashboardService.java",
            r"service\CustomerProfileService.java",
            r"service\CustomerSelfRegistrationService.java",
            r"service\PdfGeneratorService.java",
            r"service\EmailService.java",
            r"dto\ApiResponse.java",
            r"dto\auth\CustomerSelfRegistrationRequest.java",
            r"dto\auth\CustomerSelfRegistrationResponse.java",
            r"exception\BadRequestException.java",
            r"exception\ResourceNotFoundException.java",
            r"exception\DuplicateResourceException.java",
            r"exception\GlobalExceptionHandler.java",
            r"security\CustomUserDetailsService.java",
            r"security\Jwtutil.java"
        ],
        "dto_dirs": [r"dto\customer"]
    },
    "sme-service": {
        "package": "com.voltix.sme",
        "port": "8084",
        "db": "./data/sme-db",
        "files": [
            r"controller\SmeComplaintController.java",
            r"controller\SmeDashboardController.java",
            r"service\SmeComplaintService.java",
            r"service\SmeDashboardService.java",
            r"dto\ApiResponse.java",
            r"exception\BadRequestException.java",
            r"exception\ResourceNotFoundException.java",
            r"exception\DuplicateResourceException.java",
            r"exception\GlobalExceptionHandler.java",
            r"security\CustomUserDetailsService.java",
            r"security\Jwtutil.java"
        ],
        "dto_dirs": [r"dto\sme"]
    },
    "payment-service": {
        "package": "com.voltix.payment",
        "port": "8085",
        "db": "./data/payment-db",
        "files": [
            r"controller\CustomerPaymentController.java",
            r"controller\CustomerInvoiceController.java",
            r"controller\CustomerReceiptController.java",
            r"service\CustomerPaymentService.java",
            r"service\CustomerInvoiceService.java",
            r"service\CustomerReceiptService.java",
            r"service\PdfGeneratorService.java",
            r"entity\Payment.java",
            r"entity\PaymentBill.java",
            r"entity\PaymentMethod.java",
            r"entity\PaymentStatusType.java",
            r"repository\PaymentRepository.java",
            r"repository\PaymentBillRepository.java",
            r"dto\ApiResponse.java",
            r"dto\customer\PaymentProcessRequest.java",
            r"dto\customer\PaymentProcessResponse.java",
            r"dto\customer\PaymentSummaryBillResponse.java",
            r"dto\customer\PaymentSummaryRequest.java",
            r"dto\customer\PaymentSummaryResponse.java",
            r"dto\customer\InvoiceBillItemResponse.java",
            r"dto\customer\InvoiceResponse.java",
            r"exception\BadRequestException.java",
            r"exception\ResourceNotFoundException.java",
            r"exception\DuplicateResourceException.java",
            r"exception\GlobalExceptionHandler.java",
            r"security\CustomUserDetailsService.java",
            r"security\Jwtutil.java"
        ],
        "dto_dirs": []
    }
}

def generate_pom(service_name, config):
    deps = """
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-starter-netflix-eureka-client</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-starter-openfeign</artifactId>
        </dependency>
        <dependency>
            <groupId>org.apache.derby</groupId>
            <artifactId>derby</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.apache.derby</groupId>
            <artifactId>derbytools</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.hibernate.orm</groupId>
            <artifactId>hibernate-community-dialects</artifactId>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>0.12.6</version>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>0.12.6</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>0.12.6</version>
            <scope>runtime</scope>
        </dependency>
"""
    if "EmailService.java" in config["files"]:
        deps += """
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-mail</artifactId>
        </dependency>
"""
    if "PdfGeneratorService.java" in config["files"]:
        deps += """
        <dependency>
            <groupId>com.github.librepdf</groupId>
            <artifactId>openpdf</artifactId>
            <version>2.0.3</version>
        </dependency>
"""
    pom_content = f"""<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>com.voltix</groupId>
        <artifactId>voltix-microservices</artifactId>
        <version>0.0.1-SNAPSHOT</version>
    </parent>
    <artifactId>{service_name}</artifactId>
    <name>{service_name}</name>
    <dependencies>{deps}</dependencies>
</project>
"""
    with open(os.path.join(base_dest, service_name, "pom.xml"), 'w', encoding='utf-8') as f:
        f.write(pom_content)

def generate_app_class(service_name, config):
    pkg = config["package"]
    app_class_name = service_name.split('-')[0].capitalize() + "ServiceApplication"
    content = f"""package {pkg};

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
public class {app_class_name} {{
    public static void main(String[] args) {{
        SpringApplication.run({app_class_name}.class, args);
    }}
}}
"""
    path = os.path.join(base_dest, service_name, "src", "main", "java", *pkg.split('.'), f"{app_class_name}.java")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

def generate_props(service_name, config):
    content = f"""spring.application.name={service_name}
server.port={config["port"]}
eureka.client.service-url.defaultZone=http://localhost:8761/eureka/
spring.datasource.url=jdbc:derby:{config["db"]};create=true
spring.datasource.driver-class-name=org.apache.derby.iapi.jdbc.AutoloadedDriver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
app.jwt.secret=VoltixSecretKeyForJwtTokenGenerationVoltixSecretKey2026
app.jwt.expiration=3600000
"""
    if service_name == "admin-service":
        content += """spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=5MB
"""
    if "EmailService.java" in config["files"]:
        content += """spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=atssriteshbisi@gmail.com
spring.mail.password=sxasatgnqjiulvnh
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true
"""
    path = os.path.join(base_dest, service_name, "src", "main", "resources", "application.properties")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

def copy_file(src_rel, service_name, pkg):
    src_file = os.path.join(src_dir, src_rel)
    if not os.path.exists(src_file):
        print(f"Not found: {src_file}")
        return
    with open(src_file, 'r', encoding='utf-8') as f:
        content = f.read()
    content = content.replace("package com.voltix.voltix_backend", f"package {pkg}")
    content = content.replace("import com.voltix.voltix_backend", f"import {pkg}")
    
    dest_file = os.path.join(base_dest, service_name, "src", "main", "java", *pkg.split('.'), src_rel)
    os.makedirs(os.path.dirname(dest_file), exist_ok=True)
    with open(dest_file, 'w', encoding='utf-8') as f:
        f.write(content)

for srv, cfg in services.items():
    print(f"Scaffolding {srv}...")
    os.makedirs(os.path.join(base_dest, srv), exist_ok=True)
    generate_pom(srv, cfg)
    generate_app_class(srv, cfg)
    generate_props(srv, cfg)
    
    for f in cfg["files"]:
        copy_file(f, srv, cfg["package"])
        
    for d in cfg["dto_dirs"]:
        src_d = os.path.join(src_dir, d)
        if os.path.exists(src_d):
            for file in os.listdir(src_d):
                if file.endswith(".java"):
                    copy_file(os.path.join(d, file), srv, cfg["package"])

print("All scaffolding done.")
