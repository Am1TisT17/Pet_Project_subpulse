package com.subpulse.service;

import com.subpulse.dto.category.CategoryRequest;
import com.subpulse.dto.category.CategoryResponse;
import com.subpulse.entity.Category;
import com.subpulse.entity.User;
import com.subpulse.exception.ResourceNotFoundException;
import com.subpulse.repository.CategoryRepository;
import com.subpulse.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public CategoryService(CategoryRepository categoryRepository, UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> list(UUID userId) {
        return categoryRepository.findAllByUserIdOrderByNameAsc(userId).stream()
            .map(CategoryResponse::from)
            .toList();
    }

    @Transactional
    public CategoryResponse create(UUID userId, CategoryRequest request) {
        User user = userRepository.getReferenceById(userId);
        Category category = new Category();
        category.setUser(user);
        applyFields(category, request);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(UUID userId, UUID categoryId, CategoryRequest request) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        applyFields(category, request);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public void delete(UUID userId, UUID categoryId) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        categoryRepository.delete(category);
    }

    private void applyFields(Category category, CategoryRequest request) {
        category.setName(request.name().trim());
        category.setColorHex(request.colorHex() != null ? request.colorHex() : "#10B981");
        category.setIcon(request.icon() != null && !request.icon().isBlank() ? request.icon().trim() : "layers");
        category.setMonthlyBudgetLimit(request.monthlyBudgetLimit());
    }
}
