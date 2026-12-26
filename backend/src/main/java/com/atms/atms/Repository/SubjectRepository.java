package com.atms.atms.Repository;

import com.atms.atms.Entities.SubjectDetails;
import com.atms.atms.Entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubjectRepository extends JpaRepository<SubjectDetails,Long> {
    List<SubjectDetails> findByTeacher(User teacher);
    boolean existsBySubjectCode(String subjectCode);
}
