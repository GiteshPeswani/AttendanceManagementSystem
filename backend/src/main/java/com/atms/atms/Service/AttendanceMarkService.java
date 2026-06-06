package com.atms.atms.Service;


import com.atms.atms.DTO.AttendanceDTO;
import com.atms.atms.DTO.AttendanceSessionDTO;
import com.atms.atms.DTO.PresentMessageDTO;
import com.atms.atms.DTO.SubjectDTO;
import com.atms.atms.ENUM.Status;
import com.atms.atms.Entities.Attendance;
import com.atms.atms.Entities.AttendanceSession;
import com.atms.atms.Entities.SubjectDetails;
import com.atms.atms.Entities.User;
import com.atms.atms.Repository.AttendanceMarkRepository;
import com.atms.atms.Repository.AttendanceSessionRepository;
import com.atms.atms.Repository.SubjectRepository;
import com.atms.atms.Repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AttendanceMarkService {
    @Autowired
    UserRepository userRepository;
    @Autowired
    AttendanceSessionRepository attendanceSessionRepository;
    @Autowired
    SubjectRepository subjectRepository;
    @Autowired
    AttendanceMarkRepository attendanceMarkRepository;

    @Autowired
    NotificationService notificationService;


    @Autowired
    AttendancePublisherService attendancePublisherService;
    @Autowired
    ObjectMapper objectMapper;






    public void markattendance(Authentication authentication, Long sessionId){
        User user=userRepository.findByEmailId(authentication.getName());

        Attendance attendance=new Attendance();
//        attendanceDTO.setAttendanceSession(attendanceSessionDTO);
        AttendanceSession attendanceSession=attendanceSessionRepository.findById(sessionId).
                orElseThrow(()->new RuntimeException("Session toh hua he nhi hia bhau"));

        attendance.setAttendanceSession(attendanceSession);
        attendance.setStudent(user);


        attendance.setSubjectDetails(attendanceSession.getSubjectDetails());
        attendance.setStatus(Status.PRESENT);
        attendance.setTimestamp(LocalDateTime.now());
        attendanceMarkRepository.save(attendance);
//        notificationService.sendMessage("9011469198");

//    key value manegega yeh dono ka datatype string string hai

        PresentMessageDTO presentMessageDTO=new PresentMessageDTO();

        presentMessageDTO.setFullName(user.getFullName());
        presentMessageDTO.setDepartment(user.getDepartment());
        presentMessageDTO.setRollNumber(user.getRollNumber());
        presentMessageDTO.setTeacherName(attendanceSession.getTeacher().getFullName());
        presentMessageDTO.setSemester(user.getSemester());
        presentMessageDTO.setSubjectName(attendanceSession.getSubjectDetails().getSubjectName());
        presentMessageDTO.setPhone(user.getPhone());


//        attendancePublisherService.publish(presentMessageDTO);
        attendancePublisherService.publishAttendance(presentMessageDTO);




    }

}
