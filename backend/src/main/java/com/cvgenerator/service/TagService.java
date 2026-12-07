package com.cvgenerator.service;

import com.cvgenerator.entity.Tag;
import com.cvgenerator.repository.TagRepository;
import com.cvgenerator.service.dto.TagDTO;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TagService {

    @Autowired
    private TagRepository tagRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<TagDTO> getAllTags(String email) {
        if (email == null) {
            return new java.util.ArrayList<>();
        }
        java.util.Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            return new java.util.ArrayList<>();
        }
        User user = userOpt.get();
        return tagRepository.findByUserId(user.getId()).stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Transactional
    public TagDTO createTag(String email, TagDTO dto) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Tag tag = new Tag();
        tag.setUser(user);
        tag.setTagName(dto.getName());
        tag.setColorCode(dto.getColorCode() != null ? dto.getColorCode() : "#000000");
        tag = tagRepository.save(tag);
        return mapToDTO(tag);
    }

    @Transactional
    public TagDTO updateTag(String email, @org.springframework.lang.NonNull Long id, TagDTO dto) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Tag tag = tagRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Tag not found"));
        
        if (!tag.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }

        if (dto.getName() != null) tag.setTagName(dto.getName());
        if (dto.getColorCode() != null) tag.setColorCode(dto.getColorCode());
        tag = tagRepository.save(tag);
        return mapToDTO(tag);
    }

    @Transactional
    public void deleteTag(String email, @org.springframework.lang.NonNull Long id) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Tag tag = tagRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Tag not found"));
        
        if (!tag.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }
        tagRepository.delete(tag);
    }

    private TagDTO mapToDTO(Tag tag) {
        TagDTO dto = new TagDTO();
        dto.setId(tag.getId());
        dto.setName(tag.getTagName());
        dto.setColorCode(tag.getColorCode());
        return dto;
    }
}
