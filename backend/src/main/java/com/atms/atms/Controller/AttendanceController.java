package com.atms.atms.Controller;


import com.atms.atms.DTO.AttendanceDTO;
import com.atms.atms.DTO.AttendanceSessionDTO;
import com.atms.atms.Entities.Attendance;
import com.atms.atms.Entities.AttendanceSession;
import com.atms.atms.Entities.User;
import com.atms.atms.Repository.AttendanceMarkRepository;
import com.atms.atms.Repository.UserRepository;
import com.atms.atms.Service.AttendanceMarkService;
import com.atms.atms.Service.AttendanceSessionService;
import org.apache.coyote.Response;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class AttendanceController {
    @Autowired
    AttendanceMarkService attendanceMarkService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    AttendanceMarkRepository attendanceMarkRepository;

    @PostMapping("/markAttendance/{sessionId}")
    public ResponseEntity<?>markAttendance(Authentication authentication,@PathVariable Long sessionId){
        try{
            attendanceMarkService.markattendance(authentication,sessionId);
            return ResponseEntity.ok().body(Map.of("message", "Attendance Marked Successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("Some error occured",e.getMessage() ));
        }
    }

    @GetMapping("/student/attendance")
    public ResponseEntity<?> getStudentAttendance(Authentication authentication) {
        try {
            User user = userRepository.findByEmailId(authentication.getName());
            if (user == null) {
                return ResponseEntity.badRequest().body("User not found");
            }
            List<Attendance> attendanceList = attendanceMarkRepository.findByStudent(user);
            return ResponseEntity.ok(attendanceList);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
