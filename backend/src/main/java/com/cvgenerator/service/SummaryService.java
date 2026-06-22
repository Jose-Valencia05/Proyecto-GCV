package com.cvgenerator.service;

import com.cvgenerator.entity.Summary;
import com.cvgenerator.entity.Tag;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.SummaryRepository;
import com.cvgenerator.repository.TagRepository;
import com.cvgenerator.repository.UserRepository;
import com.cvgenerator.service.dto.SummaryDTO;
import com.cvgenerator.service.dto.TagDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
import java.util.ArrayList;

@Service
public class SummaryService {

    @Autowired
    private SummaryRepository summaryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TagRepository tagRepository;

    @Transactional(readOnly = true)
    public List<SummaryDTO> getMySummaries(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
        return summaryRepository.findByUserId(user.getId()).stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional
    public SummaryDTO createSummary(String email, SummaryDTO dto) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        Summary summary = new Summary();
        summary.setUser(user);
        summary.setContent(dto.getContent());
        summary.setActive(dto.isActive());
        
        if (dto.isActive()) {
            deactivateOtherSummaries(user.getId());
        }

        if (dto.getTags() != null) {
            summary.setTags(dto.getTags().stream()
                .filter(t -> t.getId() != null)
                .map(t -> tagRepository.findById(t.getId()).orElse(null))
                .filter(t -> t != null)
                .collect(Collectors.toList()));
        }

        summary = summaryRepository.save(summary);
        return mapToDTO(summary);
    }

    @Transactional
    public SummaryDTO updateSummary(String email, @org.springframework.lang.NonNull Long id, SummaryDTO dto) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Summary summary = summaryRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Summary not found"));

        if (!summary.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }

        if (dto.getContent() != null) {
            summary.setContent(dto.getContent());
        }

        if (dto.isActive() && !summary.isActive()) {
            deactivateOtherSummaries(user.getId());
        }
        
        summary.setActive(dto.isActive());

        if (dto.getTags() != null) {
            summary.setTags(dto.getTags().stream()
                .filter(t -> t.getId() != null)
                .map(t -> tagRepository.findById(t.getId()).orElse(null))
                .filter(t -> t != null)
                .collect(Collectors.toList()));
        }

        summary = summaryRepository.save(summary);
        return mapToDTO(summary);
    }

    @Transactional
    public void deleteSummary(String email, @org.springframework.lang.NonNull Long id) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Summary summary = summaryRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Summary not found"));

        if (!summary.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }
        summaryRepository.delete(summary);
    }

    private void deactivateOtherSummaries(Long userId) {
        List<Summary> activeSummaries = summaryRepository.findByUserId(userId).stream()
            .filter(Summary::isActive)
            .collect(Collectors.toList());
        
        for (Summary active : activeSummaries) {
            active.setActive(false);
            summaryRepository.save(active);
        }
    }

    private SummaryDTO mapToDTO(Summary summary) {
        SummaryDTO dto = new SummaryDTO();
        dto.setId(summary.getId());
        dto.setContent(summary.getContent());
        dto.setActive(summary.isActive());
        
        if (summary.getTags() != null) {
            dto.setTags(summary.getTags().stream().map(this::mapTagToDTO).collect(Collectors.toList()));
        } else {
            dto.setTags(new ArrayList<>());
        }
        return dto;
    }

    private TagDTO mapTagToDTO(Tag tag) {
        TagDTO dto = new TagDTO();
        dto.setId(tag.getId());
        dto.setName(tag.getTagName());
        dto.setColorCode(tag.getColorCode());
        return dto;
    }
}
