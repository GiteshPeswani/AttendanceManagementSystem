package com.atms.atms.Service;

import com.atms.atms.DTO.PresentMessageDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class AttendanceConsumerService {

    @Autowired
    NotificationService notificationService;
    @Autowired
    ObjectMapper objectMapper;



    @KafkaListener(topics="Notifications",groupId = "coaching-attendance-group")
    public void consumeAttendance(String messageJson,String phoneNumber){
        try{
            System.out.println("\n[Kafka Consumer] -> Received raw event from broker: "+messageJson);
            PresentMessageDTO presentMessageDTO=objectMapper.readValue(messageJson,PresentMessageDTO.class);
            System.out.println("[Kafka Consumer] -> Processing alert for: "+ presentMessageDTO.getFullName()+presentMessageDTO.getPhone());
            notificationService.sendMessage(presentMessageDTO);
            System.out.println("[Kafka Consumer] -> Successfully dispatched backrgound Whatsapp alert\n");
        } catch (Exception e) {
            System.out.println("[Kafka Consumer] -> Error prsing message payload "+ e.getMessage());
//            throw new RuntimeException(e);
        }
    }
//    public  void consume(String phoneNumber){
//        System.out.println(phoneNumber);
//        notificationService.sendMessage(phoneNumber,);
//
//    }
}
