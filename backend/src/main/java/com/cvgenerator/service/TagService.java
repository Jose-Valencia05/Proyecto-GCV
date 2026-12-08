package com.cvgenerator.service;

import com.cvgenerator.entity.Tag;
import com.cvgenerator.entity.User;
import com.cvgenerator.repository.TagRepository;
import com.cvgenerator.repository.UserRepository;
import com.cvgenerator.service.dto.TagDTO;
import lombok.RequiredArgsConstructor;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TagService {
    private final TagRepository tagRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<TagDTO> getAllTags(String email) {
        return userRepository.findByEmail(email)
                .map(user -> tagRepository.findByUserId(user.getId()).stream().map(this::mapToDTO).toList())
                .orElseGet(List::of);
    }

    @Transactional
    public TagDTO createTag(String email, TagDTO dto) {
        User user = lockAccount(email);
        String name = tagName(dto.getName());
        if (tagRepository.existsByUserIdAndTagName(user.getId(), name)) throw duplicateTag();
        Tag tag = new Tag();
        tag.setUser(user);
        tag.setTagName(name);
        tag.setColorCode(dto.getColorCode() != null ? tagColor(dto.getColorCode()) : "#000000");
        return saveTag(tag);
    }

    @Transactional
    public TagDTO updateTag(String email, Long id, TagDTO dto) {
        User user = lockAccount(email);
        Tag tag = ownedTag(id, user);
        if (dto.getName() != null) {
            String name = tagName(dto.getName());
            if (tagRepository.existsByUserIdAndTagNameAndIdNot(user.getId(), name, id)) throw duplicateTag();
            tag.setTagName(name);
        }
        if (dto.getColorCode() != null) tag.setColorCode(tagColor(dto.getColorCode()));
        return saveTag(tag);
    }

    @Transactional
    public void deleteTag(String email, Long id) {
        tagRepository.delete(ownedTag(id, lockAccount(email)));
    }

    private User lockAccount(String email) {
        return userRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró la cuenta."));
    }

    private Tag ownedTag(Long id, User user) {
        return tagRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró la etiqueta."));
    }

    private static String tagName(String input) {
        String value = input == null ? "" : input.strip();
        if (value.isBlank() || value.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Escribe un nombre de etiqueta de hasta 100 caracteres.");
        }
        return value;
    }

    private static String tagColor(String value) {
        if (!value.matches("#[0-9a-fA-F]{6}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Elige un color válido.");
        }
        return value;
    }

    private TagDTO saveTag(Tag tag) {
        try {
            return mapToDTO(tagRepository.saveAndFlush(tag));
        } catch (DataIntegrityViolationException e) {
            if (e.getCause() instanceof ConstraintViolationException violation
                    && violation.getConstraintName() != null && violation.getConstraintName().endsWith("uk_user_tag")) {
                throw duplicateTag();
            }
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo guardar la etiqueta.");
        }
    }

    private static ResponseStatusException duplicateTag() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una etiqueta con ese nombre.");
    }

    private TagDTO mapToDTO(Tag tag) {
        TagDTO dto = new TagDTO();
        dto.setId(tag.getId());
        dto.setName(tag.getTagName());
        dto.setColorCode(tag.getColorCode());
        return dto;
    }
}
