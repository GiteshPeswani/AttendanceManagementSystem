package com.atms.atms.Repository;

import com.atms.atms.Entities.Attendance;
import com.atms.atms.Entities.AttendanceSession;
import com.atms.atms.Entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AttendanceMarkRepository extends JpaRepository<Attendance,Long> {
    List<Attendance> findByStudent(User student);
    List<Attendance> findByAttendanceSession(AttendanceSession attendanceSession);
}
