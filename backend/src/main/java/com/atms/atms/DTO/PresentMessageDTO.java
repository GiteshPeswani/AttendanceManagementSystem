package com.atms.atms.DTO;


import com.atms.atms.ENUM.Department;
import com.atms.atms.Entities.User;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PresentMessageDTO {
    private String fullName;
    private Department department;
    private String rollNumber;
    private Integer semester;
    private String teacherName;
    private String subjectName;
    private String phone;


}
