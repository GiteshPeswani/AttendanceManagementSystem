package com.atms.atms.Service;

import com.atms.atms.DTO.PresentMessageDTO;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    @Value("${twilio.account.sid}")
    private  String SID;
    @Value("${twilio.auth.token}")
    private String TOKEN;
    @Value("${twilio.phone.number}")
    private String FROM_NUMBER;

    public void sendMessage(PresentMessageDTO presentMessageDTO){
        Twilio.init(SID,TOKEN);

        Message.creator(new PhoneNumber("whatsapp:91"+presentMessageDTO.getPhone()),
                new PhoneNumber("whatsapp:"+FROM_NUMBER),"Your child"+ presentMessageDTO.getFullName()+ presentMessageDTO.getRollNumber()+"of"+presentMessageDTO.getDepartment()+"is present for"+presentMessageDTO.getSubjectName()+"Under guidance of"+presentMessageDTO.getTeacherName()).create();



    }
}
