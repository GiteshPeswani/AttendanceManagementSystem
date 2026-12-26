package com.atms.atms.Service;

import com.atms.atms.DTO.PresentMessageDTO;
import com.twilio.Twilio;
import com.twilio.exception.ApiException;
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

        String rawPhone = presentMessageDTO.getPhone() == null ? "" : presentMessageDTO.getPhone().trim().replaceAll("[^0-9]", "");
        String toNumber = rawPhone.startsWith("91") && rawPhone.length() == 12 ? "+" + rawPhone : "+91" + rawPhone;
        String fromNumber = FROM_NUMBER.startsWith("+") ? FROM_NUMBER : "+" + FROM_NUMBER;
        boolean useWhatsApp = "+14155238886".equals(fromNumber);
        String toEndpoint = (useWhatsApp ? "whatsapp:" : "") + toNumber;
        String fromEndpoint = (useWhatsApp ? "whatsapp:" : "") + fromNumber;
        String body = String.format(
                "Your child %s (%s) of %s is present for %s under the guidance of %s.",
                presentMessageDTO.getFullName(),
                presentMessageDTO.getRollNumber(),
                presentMessageDTO.getDepartment(),
                presentMessageDTO.getSubjectName(),
                presentMessageDTO.getTeacherName()
        );

        try {
            Message.creator(
                    new PhoneNumber(toEndpoint),
                    new PhoneNumber(fromEndpoint),
                    body
            ).create();
        } catch (ApiException e) {
            System.out.println("[Twilio Error] code=" + e.getCode() + ", status=" + e.getStatusCode() + ", to=" + toEndpoint + ", from=" + fromEndpoint + ", moreInfo=" + e.getMoreInfo());
            throw e;
        }
    }
}
