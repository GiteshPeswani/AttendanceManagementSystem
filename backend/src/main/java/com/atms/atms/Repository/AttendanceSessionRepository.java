package com.atms.atms.Repository;

import com.atms.atms.Entities.AttendanceSession;
import com.atms.atms.Entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AttendanceSessionRepository extends JpaRepository<AttendanceSession,Long> {
    List<AttendanceSession> findByTeacher(User teacher);
}
