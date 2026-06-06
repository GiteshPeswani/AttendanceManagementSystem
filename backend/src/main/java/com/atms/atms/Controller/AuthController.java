package com.atms.atms.Controller;


import com.atms.atms.DTO.UserDTO;
import com.atms.atms.Entities.User;
import com.atms.atms.Repository.UserRepository;
import com.atms.atms.Service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {
    @Autowired
    AuthService authService;

    @Autowired
    UserRepository userRepository;

    @PostMapping("/register")

    public ResponseEntity<?> registerUser(@RequestBody UserDTO userDTO) {

        try {
            authService.userdetails(userDTO);
            return ResponseEntity.ok()
                    .body("User Registered Successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("{\"error\":\"Please log in\"}");
        }
        User user = userRepository.findByEmailId(authentication.getName());
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("{\"error\":\"User not found\"}");
        }
        return ResponseEntity.ok(user);
    }
}
