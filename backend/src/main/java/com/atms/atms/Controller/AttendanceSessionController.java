package com.atms.atms.Controller;

import com.atms.atms.DTO.AttendanceSessionDTO;
import com.atms.atms.Entities.AttendanceSession;
import com.atms.atms.Entities.User;
import com.atms.atms.Repository.AttendanceSessionRepository;
import com.atms.atms.Repository.UserRepository;
import com.atms.atms.Service.AttendanceSessionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class AttendanceSessionController {
    @Autowired
    AttendanceSessionService attendanceSessionService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    AttendanceSessionRepository attendanceSessionRepository;

    @PostMapping("/createSession")
    public ResponseEntity<?> createSession(Authentication authentication, @RequestBody AttendanceSessionDTO attendanceSessionDTO){
        try{
            AttendanceSession session = attendanceSessionService.createSession(authentication,attendanceSessionDTO);
            return ResponseEntity.ok().body(session);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("Some error occured",e.getMessage()));
        }
    }

    @GetMapping("/teacher/sessions")
    public ResponseEntity<?> getTeacherSessions(Authentication authentication) {
        try {
            User user = userRepository.findByEmailId(authentication.getName());
            if (user == null) {
                return ResponseEntity.badRequest().body("User not found");
            }
            List<AttendanceSession> sessions = attendanceSessionRepository.findByTeacher(user);
            return ResponseEntity.ok(sessions);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
