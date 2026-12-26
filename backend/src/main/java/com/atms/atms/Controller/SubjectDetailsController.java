package com.atms.atms.Controller;


import com.atms.atms.DTO.SubjectDTO;
import com.atms.atms.Entities.SubjectDetails;
import com.atms.atms.Entities.User;
import com.atms.atms.Repository.SubjectRepository;
import com.atms.atms.Repository.UserRepository;
import com.atms.atms.Service.TeacherDetails;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/teacher")

public class SubjectDetailsController {
    @Autowired
    private TeacherDetails teacherDetails;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @PostMapping("/addSubject")

    public ResponseEntity<?> addSubject(
            @RequestBody SubjectDTO subjectDTO,
            Authentication authentication
    ) {

        try {

            teacherDetails.enterDetails(
                    subjectDTO,
                    authentication
            );

            return ResponseEntity.ok()
                    .body("Subject Added Successfully");

        }

        catch (Exception e) {
            String message = e.getMessage() != null ? e.getMessage() : "Unable to add subject.";
            return ResponseEntity.badRequest()
                    .body(Map.of("message", message));
        }
    }

    @GetMapping("/subjects")
    public ResponseEntity<?> getSubjects(Authentication authentication) {
        try {
            User user = userRepository.findByEmailId(authentication.getName());
            if (user == null) {
                return ResponseEntity.badRequest().body("User not found");
            }
            List<SubjectDetails> subjects = subjectRepository.findByTeacher(user);
            return ResponseEntity.ok(subjects);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
